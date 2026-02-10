import React, { useEffect, useMemo, useState } from "react";

/**
 * HeaderSizeControls
 * - Adjusts table header font-size and padding via CSS variables on the container.
 * - Optional onScaleColumns(factor) lets you also scale column widths (factor is relative to BASE_PX).
 *
 * Props:
 *  - containerRef: ref to the element that wraps your table (you already have containerRef in ViewError/ViewSummary)
 *  - minPx?: number  (default 11)
 *  - maxPx?: number  (default 16)
 *  - step?: number   (default 1)
 *  - basePx?: number (default 12.5)
 *  - onScaleColumns?: (factor:number) => void   // factor = currentPx / basePx
 */
export default function HeaderSizeControls({
  containerRef,
  minPx = 11,
  maxPx = 16,
  step = 1,
  basePx = 12.5,
  onScaleColumns,
}) {
  const [px, setPx] = useState(basePx);
  const factor = useMemo(() => px / basePx, [px, basePx]);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;
   
    el.style.setProperty("--th-font", `${px}px`);
    el.style.setProperty("--th-pad-y", px <= 12 ? "4px" : "6px");
    el.style.setProperty("--th-pad-x", px <= 12 ? "6px" : "8px");
  }, [px, containerRef]);

  useEffect(() => {
    if (typeof onScaleColumns === "function") onScaleColumns(factor);
  }, [factor, onScaleColumns]);

  const dec = () => setPx((v) => Math.max(minPx, v - step));
  const inc = () => setPx((v) => Math.min(maxPx, v + step));
  const reset = () => setPx(basePx);

  return (
    <>
      
      <style>{`
        .header-size-controls{display:inline-flex;align-items:center;gap:6px;margin-left:8px}
        .header-size-controls button{
          border:1px solid #e5e7eb;background:#fff;border-radius:6px;height:26px;padding:0 8px;
          cursor:pointer;font-size:12px;line-height:24px;
        }
        .header-size-controls .readout{min-width:40px;text-align:center;font-size:12px;color:#6b7280}
        /* Apply vars only inside the container (safer than global) */
        .view-summary-container .summary-table thead th{
          font-size:var(--th-font, 12.5px) !important;
        }
        .view-summary-container .header-with-filter{
          padding:var(--th-pad-y, 6px) var(--th-pad-x, 8px) !important;
        }
      `}</style>

      
    </>
  );
}
