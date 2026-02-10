const LS_KEY = "vw:reprocessCounts";

export function datasetKeyFrom(ds) {
  return `dataset:${ds?.id ?? "unknown"}`;
}

export function getReprocessCount(datasetKey) {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw);
    return Number(map[datasetKey] || 0);
  } catch {
    return 0;
  }
}

/** add N to the count for the dataset key */
export function syncReprocessingStatus(datasetKey, add = 0) {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[datasetKey] = Number(map[datasetKey] || 0) + Number(add || 0);
    localStorage.setItem(LS_KEY, JSON.stringify(map));
  } catch {}
}
