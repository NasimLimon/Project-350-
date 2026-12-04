function parsePositiveId(raw) {
  const str = String(raw || "").trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

module.exports = { parsePositiveId };
