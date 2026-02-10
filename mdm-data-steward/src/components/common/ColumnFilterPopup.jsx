import React, { useEffect, useMemo, useRef, useState } from "react";

export default function ColumnFilterPopup({
  columnKey,
  data,
  selectedValues = [],
  onApply,
  onClear,
  onClose,
  anchorElement,
}) {
  const popRef = useRef(null);
  const [search, setSearch] = useState("");
  const [values, setValues] = useState(new Set(selectedValues));

  const uniqueVals = useMemo(() => {
    const s = new Set();
    data.forEach((r) => {
      const v = r?.[columnKey];
      s.add(v == null ? "" : String(v));
    });
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [data, columnKey]);

  const filtered = useMemo(() => {
    if (!search) return uniqueVals;
    const q = search.toLowerCase();
    return uniqueVals.filter((v) => String(v).toLowerCase().includes(q));
  }, [uniqueVals, search]);

  useEffect(() => {
    const onDocClick = (ev) => {
      const el = popRef.current;
      if (!el) return;
      if (el.contains(ev.target)) return;
      if (anchorElement?.contains?.(ev.target)) return;
      onClose?.();
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [onClose, anchorElement]);

  // position near anchor
  const style = {};
  if (anchorElement) {
    const rect = anchorElement.getBoundingClientRect();
    style.left = Math.max(12, rect.left - 200);
    style.top = rect.bottom + 6 + window.scrollY;
  }

  const toggle = (v) => {
    const next = new Set(values);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    setValues(next);
  };

  return (
    <div className="ve-filter-pop" style={style} ref={popRef}>
      <div className="ve-filter-head">
        <input
          className="filter-search"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", border: "1px solid #e5e7eb", borderRadius: 6, padding: "4px 8px" }}
        />
      </div>
      <div className="ve-filter-body">
        {filtered.map((v) => (
          <label className="ve-filter-item checkbox-option" key={v}>
            <input
              type="checkbox"
              checked={values.has(v)}
              onChange={() => toggle(v)}
            />
            <span>{v || "—"}</span>
          </label>
        ))}
      </div>
      <div className="ve-col-pop-actions popup-actions">
        <button className="btn-blue" onClick={() => onApply?.(Array.from(values))}>
          OK
        </button>
        <button className="btn-cancel" onClick={() => onClear?.()}>
          Clear
        </button>
      </div>
    </div>
  );
}
