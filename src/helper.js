export function checkHeading(str) {
  if (!str) return false;
  const clean = String(str).replace(/^\s*(\*\s*\*\*|\*\*|\*|###)\s*/g, "").trim();
  return /^(\*\s*\*\*|\*\*|###)/.test(String(str).trim()) || /:$/.test(clean);
}

export function replaceHeadingStarts(str) {
  if (!str) return "";
  return String(str)
    .replace(/^\s*(\*\s*\*\*|\*\*|\*|###)\s*/g, "")
    .replace(/\*\*/g, "")
    .replace(/\*$/g, "")
    .trim();
}

