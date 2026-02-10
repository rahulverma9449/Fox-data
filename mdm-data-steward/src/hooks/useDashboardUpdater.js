// src/hooks/useDashboardUpdater.js
// Keeps your dashboard datasets in sync with app-wide events.

import { useEffect } from "react";

/** Event name (keep in sync across the app) */
const EV_DASHBOARD = "vw:dashboard:update";

/** Build a robust dataset key from various shapes used in the UI */
function datasetKeyFrom(obj = {}) {
  return (
    obj.key ??
    obj.datasetKey ??
    obj.name ??
    obj.datasetName ??
    obj.title ??
    String(obj.id ?? "")
  );
}

/** Merge nested metrics safely without mutating originals */
function mergeMetrics(prev = {}, next = {}) {
  const out = { ...prev };
  for (const k of Object.keys(next || {})) {
    const v = next[k];
    if (
      v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      prev[k] &&
      typeof prev[k] === "object" &&
      !Array.isArray(prev[k])
    ) {
      out[k] = { ...prev[k], ...v };
    } else {
      out[k] = v;
    }
  }
  return out;
}

/**
 * Wire dashboard tiles to live updates.
 * setDatasets: React setState from useState([...datasets])
 *
 * Event payload example:
 * window.dispatchEvent(new CustomEvent('vw:dashboard:update', {
 *   detail: {
 *     datasetId,          // or datasetKey
 *     datasetKey,
 *     metrics: { errors:{open:12}, throughput: 55 },
 *     reprocessCount: 9,  // optional
 *     fixedTotal: 4,      // optional absolute
 *     fixedDelta: +1      // optional delta
 *   }
 * }))
 */
export function useDashboardUpdater(setDatasets) {
  useEffect(() => {
    const onUpdate = (e) => {
      const d = (e && e.detail) || {};
      const { datasetId, datasetKey, metrics, reprocessCount, fixedTotal, fixedDelta } = d;
      if (!datasetId && !datasetKey && metrics == null && reprocessCount == null && fixedTotal == null && fixedDelta == null) {
        return;
      }

      setDatasets((prev) =>
        prev.map((ds) => {
          const dsKey = datasetKeyFrom(ds);
          const matches =
            (datasetId != null && ds.id === datasetId) ||
            (datasetKey != null && dsKey === datasetKey);

          if (!matches) return ds;

          const next = { ...ds };

          if (metrics && typeof metrics === "object") {
            next.metrics = mergeMetrics(ds.metrics, metrics);
          }
          if (typeof reprocessCount === "number") {
            next.reprocess = reprocessCount;
          }
          if (typeof fixedTotal === "number") {
            next.fixed = fixedTotal;
          } else if (typeof fixedDelta === "number") {
            const curr = typeof ds.fixed === "number" ? ds.fixed : 0;
            next.fixed = Math.max(0, curr + fixedDelta);
          }

          next.lastUpdated = new Date().toISOString();
          return next;
        })
      );
    };

    window.addEventListener(EV_DASHBOARD, onUpdate);
    return () => window.removeEventListener(EV_DASHBOARD, onUpdate);
  }, [setDatasets]);
}
