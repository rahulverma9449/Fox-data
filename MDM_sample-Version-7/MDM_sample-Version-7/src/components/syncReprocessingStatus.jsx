// src/components/syncReprocessingStatus.js

// Single source of truth for "Flagged For Reprocessing" counts
const LS_KEY = "vw.reprocessCounts.v1"; // { [datasetKey]: number }

export function datasetKeyFrom(ds) {
  // Be consistent EVERYWHERE: name → datasetName → title → id → "Dataset"
  return (
    ds?.name ||
    ds?.datasetName ||
    ds?.title ||
    ds?.id ||
    "Dataset"
  );
}

function readStore() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || "{}");
  } catch {
    return {};
  }
}
function writeStore(obj) {
  localStorage.setItem(LS_KEY, JSON.stringify(obj));
}

export function getReprocessCount(datasetKey) {
  const store = readStore();
  return Number(store[datasetKey] || 0);
}

export function setReprocessCount(datasetKey, count) {
  const store = readStore();
  store[datasetKey] = Math.max(0, Number(count) || 0);
  writeStore(store);

  // Notify listeners (Dashboard)
  window.dispatchEvent(
    new CustomEvent("vw:reprocess:update", {
      detail: { datasetKey, count: store[datasetKey] },
    })
  );
}

/** Increment by `addedCount` after a fix action in View Summary */
export function syncReprocessingStatus(datasetKey, addedCount) {
  if (!datasetKey) return;
  const current = getReprocessCount(datasetKey);
  const next = Math.max(0, current + (Number(addedCount) || 0));
  setReprocessCount(datasetKey, next);
}

/** Optional helper if you need to reset a dataset’s count (post reprocess) */
export function resetReprocessCount(datasetKey) {
  setReprocessCount(datasetKey, 0);
}

/** Optional: split a dashboard “Flagged As Error” number evenly by buckets */
export function distributeErrorCounts(total, buckets = []) {
  const n = Math.max(0, Number(total) || 0);
  if (!buckets.length) return {};
  const base = Math.floor(n / buckets.length);
  const rem = n % buckets.length;
  const out = {};
  buckets.forEach((b, i) => (out[b] = base + (i < rem ? 1 : 0)));
  return out;
}
