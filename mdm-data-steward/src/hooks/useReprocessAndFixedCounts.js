// src/hooks/useReprocessAndFixedCounts.js
// Centralizes reprocess & fixed counts maps with localStorage persistence.

import { useEffect, useState } from "react";
import { getReprocessCount } from "../utils/syncReprocessingStatus";

/** Event names (keep in sync across the app) */
const EV_DASHBOARD = "vw:dashboard:update";
const EV_REPROCESS = "vw:reprocess:update";
const EV_FIXED = "vw:fixed:update";

/** LocalStorage key for fixed counts */
const FIXED_MAP_KEY = "vw:fixedMap";

/** Robust dataset key builder */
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

function loadFixedMap() {
  try {
    const raw = localStorage.getItem(FIXED_MAP_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
function saveFixedMap(map) {
  try {
    localStorage.setItem(FIXED_MAP_KEY, JSON.stringify(map));
  } catch {}
}

/**
 * rows: array of dashboard items (each must have id/name/datasetName/title/key)
 * returns { reprocessMap, fixedMap }
 */
export default function useReprocessAndFixedCounts(rows) {
  // seed from current rows
  const [reprocessMap, setReprocessMap] = useState(() => {
    const initial = {};
    (rows || []).forEach((r) => {
      const key = datasetKeyFrom(r);
      initial[key] = getReprocessCount(key);
    });
    return initial;
  });

  const [fixedMap, setFixedMap] = useState(() => loadFixedMap());

  // Dedicated events: reprocess & fixed
  useEffect(() => {
    const handler = (e) => {
      const d = (e && e.detail) || {};
      const key = datasetKeyFrom(d);
      if (!key) return;

      // Reprocess count (absolute)
      if (typeof d.count === "number") {
        setReprocessMap((prev) => ({ ...prev, [key]: d.count }));
      }

      // Fixed: absolute or delta
      setFixedMap((prev) => {
        const prevVal = prev[key] || 0;
        const nextVal =
          typeof d.fixedTotal === "number"
            ? d.fixedTotal
            : typeof d.fixedDelta === "number"
            ? Math.max(0, prevVal + d.fixedDelta)
            : prevVal;

        if (nextVal === prevVal) return prev;
        const next = { ...prev, [key]: nextVal };
        saveFixedMap(next);
        return next;
      });
    };

    window.addEventListener(EV_REPROCESS, handler);
    window.addEventListener(EV_FIXED, handler);
    return () => {
      window.removeEventListener(EV_REPROCESS, handler);
      window.removeEventListener(EV_FIXED, handler);
    };
  }, []);

  // Reflect generic dashboard updates that include counts
  useEffect(() => {
    const onDashboardUpdate = (e) => {
      const d = (e && e.detail) || {};
      const key = d.datasetKey ?? d.key ?? d.name ?? d.datasetName;
      if (!key) return;

      if (typeof d.reprocessCount === "number") {
        setReprocessMap((prev) => ({ ...prev, [key]: d.reprocessCount }));
      }
      setFixedMap((prev) => {
        const prevVal = prev[key] || 0;
        const nextVal =
          typeof d.fixedTotal === "number"
            ? d.fixedTotal
            : typeof d.fixedDelta === "number"
            ? Math.max(0, prevVal + d.fixedDelta)
            : prevVal;
        if (nextVal === prevVal) return prev;
        const next = { ...prev, [key]: nextVal };
        saveFixedMap(next);
        return next;
      });
    };

    window.addEventListener(EV_DASHBOARD, onDashboardUpdate);
    return () => window.removeEventListener(EV_DASHBOARD, onDashboardUpdate);
  }, []);

  // Recompute when rows list changes
  useEffect(() => {
    setReprocessMap((prev) => {
      const next = { ...prev };
      (rows || []).forEach((r) => {
        const key = datasetKeyFrom(r);
        next[key] = getReprocessCount(key);
      });
      return next;
    });
    setFixedMap(loadFixedMap());
  }, [rows]);

  return { reprocessMap, fixedMap };
}
