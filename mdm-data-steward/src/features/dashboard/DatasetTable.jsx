import React, { useEffect, useMemo, useState } from "react";
import TablePagination from "@mui/material/TablePagination";
import { ChevronDown, ChevronUp } from "lucide-react";

const DEFAULT_ROWS = 30;

const DEFAULT_COLUMNS = [
  { key: "select", label: "", sortable: false },
  { key: "name", label: "Dataset Name", sortable: true },
  { key: "errorCount", label: "Flagged As Error", sortable: true },
  {
    key: "errorReprocessed",
    label: "Flagged For Reprocessing",
    sortable: true,
  },
  { key: "source", label: "Dataset Source", sortable: false },
  { key: "lastUpdated", label: "Date / Time Stamp", sortable: true },
];

export default function DatasetTable({
  allDatasets,
  selectedCategory,
  selectedDatasets,
  setSelectedDatasets,
  reprocessMap,
  fixedMap,
  columns, // optional: driven by backend
}) {
  const [sortConfig, setSortConfig] = useState({
    key: "name",
    direction: "asc",
  });
  const [pageIndex, setPageIndex] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS);

  // use backend columns if present, else fallback
  const effectiveColumns =
    columns && columns.length ? columns : DEFAULT_COLUMNS;

  // 🔁 Normalise all dataset fields once
  const datasetStats = useMemo(
    () =>
      (allDatasets || []).map((ds) => {
        // from backend: flaggedAsError / flagged_as_error
        const errorCountRaw =
          ds.errorCount ?? ds.flaggedAsError ?? ds.flagged_as_error ?? 0;

        // from backend: flaggedForReprocessing / flagged_for_reprocessing
        const errorReprocessedRaw =
          ds.errorReprocessed ??
          ds.flaggedForReprocessing ??
          ds.flagged_for_reprocessing ??
          ds.metrics?.reprocess ??
          0;

        const source =
          ds.source ?? ds.datasetSource ?? ds.dataset_source ?? "";

        const lastUpdated =
          ds.lastUpdated ??
          (typeof ds.timestamp === "string"
            ? ds.timestamp
            : ds.timestamp
            ? new Date(ds.timestamp).toLocaleString()
            : "");

        return {
          ...ds,
          errorCount: Number(errorCountRaw) || 0,
          errorReprocessed: Number(errorReprocessedRaw) || 0,
          source,
          lastUpdated,
        };
      }),
    [allDatasets]
  );

  // Filter by dropdown
  const filtered = useMemo(() => {
    if (selectedCategory === "All") return datasetStats;
    return datasetStats.filter((d) => d.name === selectedCategory);
  }, [datasetStats, selectedCategory]);

  // Sort table
  const sorted = useMemo(() => {
    const list = [...filtered];
    const { key, direction } = sortConfig;
    list.sort((a, b) => {
      const aVal = key === "errorReprocessed" ? a.errorReprocessed : a[key];
      const bVal = key === "errorReprocessed" ? b.errorReprocessed : b[key];

      if (aVal < bVal) return direction === "asc" ? -1 : 1;
      if (aVal > bVal) return direction === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filtered, sortConfig]);

  // reset to page 0 when dropdown changes
  useEffect(() => {
    setPageIndex(0);
  }, [selectedCategory]);

  // Pagination
  const paged = useMemo(() => {
    if (rowsPerPage === -1) return sorted;
    const start = pageIndex * rowsPerPage;
    return sorted.slice(start, start + rowsPerPage);
  }, [sorted, pageIndex, rowsPerPage]);

  const handleHeaderClick = (key, sortable) => {
    if (!sortable || key === "select") return;
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  };

  const renderSortIcon = (key, sortable) => {
    if (!sortable || key === "select") return null;
    if (sortConfig.key !== key)
      return <ChevronDown className="sort-icon muted" />;
    return sortConfig.direction === "asc" ? (
      <ChevronUp className="sort-icon" />
    ) : (
      <ChevronDown className="sort-icon" />
    );
  };

  return (
    <div className="table-shell">
      <div className="table-viewport">
        <table className="dataset-table">
          <thead>
            <tr>
              {effectiveColumns.map((col) => (
                <th
                  key={col.key}
                  onClick={() =>
                    handleHeaderClick(col.key, col.sortable !== false)
                  }
                >
                  <span className="th-text">
                    {col.label}
                    {renderSortIcon(col.key, col.sortable !== false)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((d) => {
              const isSelected = selectedDatasets.some((s) => s.id === d.id);
              const datasetKey = d.name || d.datasetName || "Dataset";

              // backend base value + runtime reprocessMap delta
              const extraFromMap = reprocessMap[datasetKey] ?? 0;
              const totalReprocess = d.errorReprocessed + extraFromMap;

              const fixed = fixedMap[datasetKey] ?? 0;

              return (
                <tr key={d.id} className={isSelected ? "row-selected" : ""}>
                  {/* checkbox column */}
                  <td>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() =>
                        setSelectedDatasets((prev) =>
                          prev.find((x) => x.id === d.id)
                            ? prev.filter((x) => x.id !== d.id)
                            : [d]
                        )
                      }
                    />
                  </td>

                  {/* data columns */}
                  {effectiveColumns
                    .filter((c) => c.key !== "select")
                    .map((col) => {
                      if (col.key === "name") {
                        return <td key={col.key}>{d.name}</td>;
                      }
                      if (col.key === "errorCount") {
                        return <td key={col.key}>{d.errorCount}</td>;
                      }
                      if (col.key === "errorReprocessed") {
                        return (
                          <td key={col.key} className="green-cell">
                            <div className="re-cell">
                              <span>{totalReprocess}</span>
                              {fixed > 0 && (
                                <span className="fixed-pill">
                                  {fixed} fixed
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      }
                      if (col.key === "source") {
                        return <td key={col.key}>{d.source || ""}</td>;
                      }
                      if (col.key === "lastUpdated") {
                        return <td key={col.key}>{d.lastUpdated || ""}</td>;
                      }

                      // fallback for any extra columns
                      return <td key={col.key}>{d[col.key]}</td>;
                    })}
                </tr>
              );
            })}
            {!paged.length && (
              <tr>
                <td colSpan={effectiveColumns.length} className="empty-cell">
                  No data
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <TablePagination
          component="div"
          count={sorted.length}
          page={pageIndex}
          onPageChange={(_, p) => setPageIndex(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPageIndex(0);
          }}
          rowsPerPageOptions={[25, 30, 50, 100]}
          labelRowsPerPage="Rows per page:"
        />
      </div>
    </div>
  );
}
