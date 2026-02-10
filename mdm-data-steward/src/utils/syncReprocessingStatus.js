// --- constants ---
const KEY_PREFIX = "vw.reprocess.";

// --- helper ---
export function datasetKeyFrom(name) {
  if (!name || typeof name !== "string") return `${KEY_PREFIX}unknown`;
  return `${KEY_PREFIX}${name.trim()}`;
}

// --- read count ---
export function getReprocessCount(name) {
  try {
    const raw = localStorage.getItem(datasetKeyFrom(name));
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch (err) {
    console.error("Error reading reprocess count:", err);
    return 0;
  }
}

// --- write count ---
export function setReprocessCount(name, count) {
  try {
    const safeCount = Number(count) || 0;
    const key = datasetKeyFrom(name);
    localStorage.setItem(key, JSON.stringify(safeCount));

    // Notify listeners (e.g., dashboard widgets)
    window.dispatchEvent(
      new CustomEvent("vw:reprocess:update", {
        detail: { datasetKey: key, count: safeCount },
      })
    );
  } catch (err) {
    console.error("Error setting reprocess count:", err);
  }
}
