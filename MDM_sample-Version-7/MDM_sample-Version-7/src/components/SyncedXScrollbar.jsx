import React, { useEffect, useRef } from "react";

/**
 * Footer X-scrollbar synced with a horizontally scrollable viewport.
 * Usage:
 *   const viewportRef = useRef(null);
 *   ...
 *   <div className="scrollable-table">
 *     <div className="table-viewport" ref={viewportRef}> ...table... </div>
 *     <SyncedXScrollbar viewportRef={viewportRef} deps={[pageIndex, rows.length, columns.length]} />
 *   </div>
 */
export default function SyncedXScrollbar({ viewportRef, deps = [] }) {
  const barRef = useRef(null);
  const spacerRef = useRef(null);

  useEffect(() => {
    const vp = viewportRef.current;
    const bar = barRef.current;
    const spacer = spacerRef.current;
    if (!vp || !bar || !spacer) return;

    // keep footer spacer width equal to table scrollWidth
    const setWidth = () => {
      spacer.style.width = vp.scrollWidth + "px";
    };
    setWidth();

    const ro = new ResizeObserver(setWidth);
    ro.observe(vp);

    // two-way scroll sync
    const onVp = () => (bar.scrollLeft = vp.scrollLeft);
    const onBar = () => (vp.scrollLeft = bar.scrollLeft);

    vp.addEventListener("scroll", onVp, { passive: true });
    bar.addEventListener("scroll", onBar, { passive: true });

    return () => {
      ro.disconnect();
      vp.removeEventListener("scroll", onVp);
      bar.removeEventListener("scroll", onBar);
    };
  }, deps);

  // reset to column 1 when deps change (e.g., pagination)
  useEffect(() => {
    const vp = viewportRef.current;
    const bar = barRef.current;
    if (vp && bar) {
      vp.scrollLeft = 0;
      bar.scrollLeft = 0;
    }
  }, deps);

  return (
    <div className="bottom-scrollbar" ref={barRef} role="scrollbar" aria-label="Horizontal table scrollbar">
      <div className="spacer" ref={spacerRef} />
    </div>
  );
}
