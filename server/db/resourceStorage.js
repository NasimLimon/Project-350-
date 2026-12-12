const fs = require("fs");
const path = require("path");
const { pool } = require("../config/db");

const CHUNK_SIZE = 4 * 1024 * 1024; // 4 MB chunks fit well below MySQL max_allowed_packet

function buildDisposition(type, fileName) {
  const safeAscii = String(fileName || "resource")
    .replace(/[^\x20-\x7E]/g, "_")
    .replace(/["\\]/g, "_");
  const encoded = encodeURIComponent(String(fileName || "resource"));
  return `${type}; filename="${safeAscii}"; filename*=UTF-8''${encoded}`;
}

async function saveResourceFileToDb(executor, resourceId, absFilePath) {
  await executor.query("DELETE FROM resource_chunks WHERE resource_id = ?", [resourceId]);

  const stat = fs.statSync(absFilePath);
  const totalSize = stat.size;
  const fd = fs.openSync(absFilePath, "r");
  const buffer = Buffer.allocUnsafe(Math.min(CHUNK_SIZE, Math.max(totalSize, 1)));

  try {
    let offset = 0;
    let chunkIndex = 0;
    if (totalSize === 0) {
      await executor.query(
        "INSERT INTO resource_chunks (resource_id, chunk_index, chunk_size, content) VALUES (?, ?, ?, ?)",
        [resourceId, 0, 0, Buffer.alloc(0)]
      );
      return 0;
    }

    while (offset < totalSize) {
      const toRead = Math.min(CHUNK_SIZE, totalSize - offset);
      const bytesRead = fs.readSync(fd, buffer, 0, toRead, offset);
      if (bytesRead <= 0) break;
      const slice = bytesRead === buffer.length ? buffer : buffer.subarray(0, bytesRead);
      await executor.query(
        "INSERT INTO resource_chunks (resource_id, chunk_index, chunk_size, content) VALUES (?, ?, ?, ?)",
        [resourceId, chunkIndex, bytesRead, slice]
      );
      offset += bytesRead;
      chunkIndex += 1;
    }
    return chunkIndex;
  } finally {
    fs.closeSync(fd);
  }
}

async function getResourceChunkSummary(resourceId) {
  const [[row]] = await pool.query(
    "SELECT COUNT(*) AS chunkCount, COALESCE(SUM(chunk_size), 0) AS totalSize FROM resource_chunks WHERE resource_id = ?",
    [resourceId]
  );
  return {
    chunkCount: Number(row?.chunkCount || 0),
    totalSize: Number(row?.totalSize || 0)
  };
}

function parseByteRange(rangeHeader, totalSize) {
  if (!rangeHeader || !String(rangeHeader).startsWith("bytes=")) return null;
  const spec = String(rangeHeader).slice(6).split(",")[0].trim();
  const [rawStart, rawEnd] = spec.split("-");
  let start = rawStart === "" ? NaN : Number(rawStart);
  let end = rawEnd === "" ? NaN : Number(rawEnd);

  if (Number.isNaN(start) && !Number.isNaN(end)) {
    start = Math.max(0, totalSize - end);
    end = totalSize - 1;
  } else if (!Number.isNaN(start) && Number.isNaN(end)) {
    end = totalSize - 1;
  }

  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end < start || start >= totalSize) {
    return { invalid: true };
  }
  end = Math.min(end, totalSize - 1);
  return { start, end };
}

async function writeChunkWithBackpressure(res, chunk) {
  if (res.destroyed || res.writableEnded) return false;
  if (!res.write(chunk)) {
    await new Promise((resolve) => {
      const onDrain = () => {
        res.off("close", onClose);
        resolve();
      };
      const onClose = () => {
        res.off("drain", onDrain);
        resolve();
      };
      res.once("drain", onDrain);
      res.once("close", onClose);
    });
  }
  return !res.destroyed && !res.writableEnded;
}

async function streamResourceFromDb(req, res, item, { inline = false } = {}) {
  const { chunkCount, totalSize } = await getResourceChunkSummary(item.id);
  if (chunkCount === 0) return false;

  const fileName = item.file_name || path.basename(item.file_path || `resource-${item.id}`);
  const mimeType = item.mime_type || "application/octet-stream";
  const dispType = inline ? "inline" : "attachment";

  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Content-Disposition", buildDisposition(dispType, fileName));
  res.setHeader("Content-Type", mimeType);

  const range = parseByteRange(req.headers.range, totalSize);
  if (range && range.invalid) {
    res.setHeader("Content-Range", `bytes */${totalSize}`);
    res.status(416).end();
    return true;
  }

  const start = range ? range.start : 0;
  const end = range ? range.end : Math.max(0, totalSize - 1);
  const contentLength = totalSize === 0 ? 0 : end - start + 1;

  if (range) {
    res.status(206);
    res.setHeader("Content-Range", `bytes ${start}-${end}/${totalSize}`);
  } else {
    res.status(200);
  }
  res.setHeader("Content-Length", String(contentLength));

  if (req.method === "HEAD" || contentLength === 0) {
    res.end();
    return true;
  }

  let aborted = false;
  req.on("close", () => {
    aborted = true;
  });

  const firstChunk = Math.floor(start / CHUNK_SIZE);
  const lastChunk = Math.floor(end / CHUNK_SIZE);

  for (let idx = firstChunk; idx <= lastChunk; idx++) {
    if (aborted || res.destroyed) break;
    const [rows] = await pool.query(
      "SELECT content FROM resource_chunks WHERE resource_id = ? AND chunk_index = ? LIMIT 1",
      [item.id, idx]
    );
    if (!rows[0]) break;
    let buf = rows[0].content;
    const sliceStart = idx === firstChunk ? start - idx * CHUNK_SIZE : 0;
    const sliceEnd = idx === lastChunk ? end - idx * CHUNK_SIZE + 1 : buf.length;
    if (sliceStart > 0 || sliceEnd < buf.length) {
      buf = buf.subarray(sliceStart, sliceEnd);
    }
    const ok = await writeChunkWithBackpressure(res, buf);
    if (!ok) break;
  }

  if (!res.writableEnded) res.end();
  return true;
}

module.exports = {
  CHUNK_SIZE,
  buildDisposition,
  saveResourceFileToDb,
  getResourceChunkSummary,
  streamResourceFromDb
};
