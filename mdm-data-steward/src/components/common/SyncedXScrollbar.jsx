import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Bottom scrollbar synced with a horizontally scrollable viewportRef
 * Props:
 *  - viewportRef: ref to the div that actually scrolls horizontally
 *  - height?: number
 *  - deps?: any[] -> trigger recalculation when things change
 */
export default function SyncedXScrollbar({ viewportRef, height = 14, deps = [] }) {
  const barRef = useRef(null);
  const [contentW, setContentW] = useState(0);
  const [barW, setBarW] = useState(0);
  const syncing = useRef(false);

  const recalc = () => {
    const viewport = viewportRef?.current;
    const bar = barRef.current;
    if (!viewport || !bar) return;
    setContentW(viewport.scrollWidth || 0);
    setBarW(bar.clientWidth || 0);
  };

  useLayoutEffect(() => {
    recalc();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const viewport = viewportRef?.current;
    const bar = barRef.current;
    if (!viewport || !bar) return;

    const onViewportScroll = () => {
      if (syncing.current) return;
      syncing.current = true;
      const ratio = (bar.scrollWidth - bar.clientWidth) / (viewport.scrollWidth - viewport.clientWidth || 1);
      bar.scrollLeft = viewport.scrollLeft * ratio;
      syncing.current = false;
    };

    const onBarScroll = () => {
      if (syncing.current) return;
      syncing.current = true;
      const ratio = (viewport.scrollWidth - viewport.clientWidth) / (bar.scrollWidth - bar.clientWidth || 1);
      viewport.scrollLeft = bar.scrollLeft * ratio;
      syncing.current = false;
    };

    const onResize = () => recalc();

    viewport.addEventListener("scroll", onViewportScroll);
    bar.addEventListener("scroll", onBarScroll);
    window.addEventListener("resize", onResize);

    recalc();

    return () => {
      viewport.removeEventListener("scroll", onViewportScroll);
      bar.removeEventListener("scroll", onBarScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [viewportRef]);

  // create a wide inner div to produce a scrollbar
  const innerWidth = Math.max(contentW, barW);

  return (
    <div
      className="bottom-scrollbar"
      ref={barRef}
      style={{
        height,
        overflowX: "auto",
        overflowY: "hidden",
        border: "1px solid #e5e7eb",
        borderTop: "none",
        borderRadius: "0 0 8px 8px",
        background: "#f9fafc",
      }}
    >
      <div style={{ width: innerWidth, height: 1 }} />
    </div>
  );
}
