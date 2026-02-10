import React from "react";

/**
 * BottomPager — controlled pager
 * Props:
 *  - page (1-based)
 *  - pageSize
 *  - total
 *  - onPageChange(nextPage)
 *  - onPageSizeChange(nextSize)
 */
export default function BottomPager({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  sizes = [25, 50, 100, 200],
}) {
  const totalPages = Math.max(1, Math.ceil((total || 0) / (pageSize || 1)));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total || 0);

  return (
    <div className="pagination-bottom-bar">
      <div className="page-options">
        <span>Rows per page:</span>
        <select
          className="page-size"
          value={pageSize}
          onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
        >
          {sizes.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>

        <span className="page-range">
          {from}–{to} of {total || 0}
        </span>

        <button
          className="nav-btn"
          onClick={() => page > 1 && onPageChange?.(page - 1)}
          disabled={page <= 1}
        >
          ◀
        </button>
        <button
          className="nav-btn"
          onClick={() => page < totalPages && onPageChange?.(page + 1)}
          disabled={page >= totalPages}
        >
          ▶
        </button>
      </div>
    </div>
  );
}
