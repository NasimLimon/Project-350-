function parsePositiveId(raw) {
  const str = String(raw || "").trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function isValidEmail(raw) {
  const str = String(raw || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str) && str.length <= 180;
}

function isValidDateStr(raw) {
  const str = String(raw || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isValidTimeStr(raw) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(raw || "").trim());
}

function isValidAchievementDate(raw) {
  const str = String(raw || "").trim();
  if (!str) return true;
  if (/^\d{4}$/.test(str)) {
    const yr = Number(str);
    return yr >= 1990 && yr <= 2100;
  }
  return isValidDateStr(str);
}

function sanitizeHttpUrl(raw) {
  let link = String(raw || "").trim();
  if (!link) return { ok: true, value: "" };
  if (/^(javascript|data|vbscript|file):/i.test(link)) {
    return { ok: false, value: "" };
  }
  if (!/^https?:\/\//i.test(link)) {
    link = "https://" + link;
  }
  try {
    const parsed = new URL(link);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, value: "" };
    }
    return { ok: true, value: parsed.toString().slice(0, 500) };
  } catch {
    return { ok: false, value: "" };
  }
}

module.exports = {
  parsePositiveId,
  isValidEmail,
  isValidDateStr,
  isValidTimeStr,
  isValidAchievementDate,
  sanitizeHttpUrl
};
