import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

/**
 * ColumnFilterPopup
 * Props (match your current usage):
 *  - columnKey: string
 *  - data: array of rows
 *  - selectedValues: array<string>
 *  - onApply(values: string[])
 *  - onClear()
 *  - onClose()
 *  - anchorElement: HTMLElement (where the popup should align)
 */
export default function ColumnFilterPopup({
  columnKey,
  data,
  selectedValues = [],
  onApply,
  onClear,
  onClose,
  anchorElement,
  width = 280,
  maxHeight = "70vh",
}) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(new Set(selectedValues));

  useEffect(() => {
    setPicked(new Set(selectedValues));
  }, [selectedValues]);

  const allValues = useMemo(() => {
    const s = new Set();
    (data || []).forEach((row) => {
      let v = row?.[columnKey];
      if (v === null || v === undefined) v = "";
      s.add(String(v));
    });
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [data, columnKey]);

  const filteredValues = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allValues;
    return allValues.filter((v) => v.toLowerCase().includes(q));
  }, [allValues, query]);

  const toggle = (val) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };

  const selectAll = (checked) => {
    setPicked(checked ? new Set(filteredValues) : new Set());
  };

  // ---- positioning (fixed + portal so it never clips) ----
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const computePos = () => {
    if (!anchorElement) return;
    const r = anchorElement.getBoundingClientRect();
    const margin = 8;
    const maxLeft = Math.max(0, window.innerWidth - width - margin);
    const left = Math.min(r.left, maxLeft);
    const top = Math.min(r.bottom + margin, window.innerHeight - 24);
    setPos({ top, left });
  };

  useLayoutEffect(() => {
    computePos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchorElement, allValues.length]);

  useEffect(() => {
    const handler = () => computePos();
    window.addEventListener("resize", handler);
    window.addEventListener("scroll", handler, true);
    return () => {
      window.removeEventListener("resize", handler);
      window.removeEventListener("scroll", handler, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const body = (
    <div
      className="column-filter-popup"
      style={{ top: pos.top, left: pos.left, width, maxHeight }}
      role="dialog"
      aria-modal="true"
    >
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <input
          className="filter-search"
          placeholder="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1 }}
        />
        <button className="btn-cancel" onClick={onClose}>✕</button>
      </div>

      {/* controls */}
      <label className="checkbox-option" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="checkbox"
          checked={filteredValues.length > 0 && filteredValues.every((v) => picked.has(v))}
          onChange={(e) => selectAll(e.target.checked)}
        />
        (Select All)
      </label>

      {/* list */}
      <div className="column-checkbox-list" style={{ overflow: "auto", maxHeight: "46vh", marginTop: 6 }}>
        {filteredValues.map((val) => (
          <label key={val} className="checkbox-option" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={picked.has(val)}
              onChange={() => toggle(val)}
            />
            <span title={val}>{val || "—"}</span>
          </label>
        ))}
        {filteredValues.length === 0 && (
          <div style={{ color: "#6b7280", fontSize: 12, padding: "6px 2px" }}>No values</div>
        )}
      </div>

      {/* actions */}
      <div className="popup-actions" style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 10 }}>
        <button className="btn-cancel" onClick={onClear}>Clear</button>
        <button className="btn-blue" onClick={() => onApply(Array.from(picked))}>OK</button>
      </div>
    </div>
  );

  return createPortal(body, document.body);
}
