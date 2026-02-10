import React, { useState, useEffect, useRef, useMemo } from "react";
import ErrorRecords from "../components/ErrorRecords.jsx";
import Reports from "./Reports.jsx";
import ViewSummaryPane from "../components/ViewSummaryPane.jsx";
import { ChevronDown, ChevronUp } from "lucide-react";
import vwLogo from "../assets/volkwagen logo2.webp";
import "../styles/Dashboard.css";
import { mockRecords } from "../components/data/mockRecords.js";
import { mockDatasets } from "../components/data/mockDatasets.js";
import { STATUS } from "../components/data/mockRecords.js";
import {
  getReprocessCount,
  setReprocessCount,     
} from "../components/syncReprocessingStatus";
import { useDashboardUpdater } from "../components/useDashboardUpdater";

// --- helpers for "fixed" counts persisted locally ---
const FIXED_MAP_KEY = "vw:fixedMap";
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
  } catch {
    /* noop */
  }
}
function resetFixedMap() {
  try {
    localStorage.removeItem(FIXED_MAP_KEY);
  } catch {
    /* noop */
  }
}

// Small hook to keep Flagged-For-Reprocessing + Fixed counts in sync with View Summary
function useReprocessAndFixedCounts(rows) {
  const [reprocessMap, setReprocessMap] = useState(() => {
    const initial = {};
    rows.forEach((r) => {
      const key = r.name || r.datasetName || r.title || "Dataset";
      initial[key] = getReprocessCount(key);
    });
    return initial;
  });

  const [fixedMap, setFixedMap] = useState(() => loadFixedMap());

  // Listen to events from ViewSummary
  useEffect(() => {
    const handler = (e) => {
      const { datasetKey, count, fixedTotal, fixedDelta } = e.detail || {};
      if (!datasetKey) return;

      // update reprocess counts
      setReprocessMap((prev) => {
        const next = { ...prev, [datasetKey]: typeof count === "number" ? count : prev[datasetKey] ?? 0 };
        return next;
      });

      // update "fixed" badge
      setFixedMap((prev) => {
        const prevVal = prev[datasetKey] || 0;
        const nextVal =
          typeof fixedTotal === "number"
            ? fixedTotal
            : typeof fixedDelta === "number"
            ? Math.max(0, prevVal + fixedDelta)
            : prevVal;
        const next = nextVal === prevVal ? prev : { ...prev, [datasetKey]: nextVal };
        if (next !== prev) saveFixedMap(next);
        return next;
      });
    };

    window.addEventListener("vw:reprocess:update", handler);
    window.addEventListener("vw:fixed:update", handler);
    return () => {
      window.removeEventListener("vw:reprocess:update", handler);
      window.removeEventListener("vw:fixed:update", handler);
    };
  }, []);

  // Re-hydrate if the row list changes (e.g., filter)
  useEffect(() => {
    setReprocessMap((prev) => {
      const next = { ...prev };
      rows.forEach((r) => {
        const key = r.name || r.datasetName || r.title || "Dataset";
        next[key] = getReprocessCount(key);
      });
      return next;
    });
    setFixedMap(loadFixedMap());
  }, [rows]);

  return { reprocessMap, fixedMap };
}

function Dashboard({ page, setPage, user, onLogout }) {
  const [records, setRecords] = useState(mockRecords);
  const [datasets, setDatasets] = useState(mockDatasets);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "name", direction: "asc" });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedDatasets, setSelectedDatasets] = useState([]);
  const [selectedSummaryDataset, setSelectedSummaryDataset] = useState(null);
  const [showSummaryPane, setShowSummaryPane] = useState(false);
  const [showErrorRecordsPage, setShowErrorRecordsPage] = useState(false);
  const [showBulkUpdatedPage, setShowBulkUpdatedPage] = useState(false);

  const categoryRef = useRef(null);
  const didZeroRef = useRef(false);  

  useDashboardUpdater(setDatasets);

  // Normalize values on first mount
  useEffect(() => {
    setDatasets((prev) =>
      prev.map((ds) => ({
        ...ds,
        errorCount: Number(ds.errorCount) || 0,
        errorReprocessed: 0, // dashboard field itself starts at 0
        lastUpdated: ds.lastUpdated || new Date().toLocaleString("en-US", { hour12: false }),
      }))
    );
  }, []);

  // ⬇️ One-time reset: set ALL datasets' "Flagged For Reprocessing" counts to 0 and clear fixed badges
  useEffect(() => {
    if (didZeroRef.current) return;
    if (!datasets || datasets.length === 0) return;

    datasets.forEach((ds) => {
      const datasetKey = ds.name || ds.datasetName || ds.title || "Dataset";
      setReprocessCount(datasetKey, 0); // persists + dispatches vw:reprocess:update
    });
    resetFixedMap(); // clear "X fixed" badges

    // nudge re-render after reset
    setRefreshTrigger((p) => p + 1);
    didZeroRef.current = true;
  }, [datasets]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) setCategoryOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const nav = [
    { id: "dashboard", label: "Dataset Dashboard" },
    { id: "reports", label: "Reports" },
  ];

  const datasetNames = useMemo(() => {
    return ["All", ...datasets.map((d) => d.name)].sort();
  }, [datasets, refreshTrigger]);

  const datasetStats = useMemo(() => {
    return datasets.map((ds) => ({
      ...ds,
      errorCount: Number(ds.errorCount) || 0,
      errorReprocessed: 0, // normalized here too
      lastUpdated: ds.lastUpdated || new Date().toLocaleString("en-US", { hour12: false }),
    }));
  }, [datasets, refreshTrigger]);

  const filteredDatasets =
    selectedCategory === "All"
      ? datasetStats
      : datasetStats.filter((d) => d.name === selectedCategory);

  const sortedDatasets = useMemo(() => {
    const sorted = [...filteredDatasets];
    sorted.sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredDatasets, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const renderSortIcon = (key) =>
    sortConfig.key !== key ? (
      <ChevronDown className="sort-icon muted" />
    ) : sortConfig.direction === "asc" ? (
      <ChevronUp className="sort-icon" />
    ) : (
      <ChevronDown className="sort-icon" />
    );

 
  const { reprocessMap, fixedMap } = useReprocessAndFixedCounts(sortedDatasets);

  const handleViewSummary = () => {
    if (selectedDatasets.length === 0) {
      alert("Please select a dataset first.");
      return;
    }
    const dataset = selectedDatasets[0];
    setSelectedSummaryDataset({
      id: dataset.id,
      name: dataset.name,
      errorCount: Number(dataset.errorCount) || 0,
    });
    setShowSummaryPane(true);
    setShowErrorRecordsPage(false);
    setShowBulkUpdatedPage(false);
  };

  const handleViewErrorRecords = () => {
    if (selectedDatasets.length === 0) {
      alert("Please select a dataset first.");
      return;
    }
    setShowErrorRecordsPage(true);
    setShowSummaryPane(false);
    setShowBulkUpdatedPage(false);
  };

  const handleCheckboxChange = (dataset) => {
    setSelectedDatasets((prev) => {
      const isSelected = prev.find((d) => d.id === dataset.id);
      return isSelected ? prev.filter((d) => d.id !== dataset.id) : [dataset];
    });
  };

  const allSelected = selectedDatasets.length > 0;

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar visible">
         <div className="sidebar-header">
    <img src={vwLogo} alt="Volkswagen Logo" className="vw-logo" />
    <span className="app-title">Data Steward UI</span>
  </div>
        
        <nav className="sidebar-nav">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => {
                setPage(n.id);
                setShowErrorRecordsPage(false);
                setShowSummaryPane(false);
                setShowBulkUpdatedPage(false);
              }}
              className={`sidebar-btn ${page === n.id ? "active" : ""}`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="main">
        <section className="content">
          <div className="content-card full-ui">
            {page === "dashboard" &&
              !showBulkUpdatedPage &&
              !showErrorRecordsPage &&
              !showSummaryPane && (
                <>
                  <div className="dashboard-header">
                    <h2 className="content-title">Dataset Dashboard</h2>
                  </div>
                <div className="confidential-tag2">CONFIDENTIAL</div>
                  <div className="filter-bar" ref={categoryRef}>
                    <div className="filter-group">
                      <label className="filter-label">Dataset Name:</label>
                      <button
                        className="dropdown-trigger"
                        onClick={() => setCategoryOpen(!categoryOpen)}
                      >
                        {selectedCategory}
                        <ChevronDown className="dropdown-icon" />
                      </button>

                      {categoryOpen && (
                        <div className="category-dropdown">
                          <ul className="category-list">
                            {datasetNames.map((name) => (
                              <li key={name}>
                                <button
                                  className={`dropdown-item ${selectedCategory === name ? "active" : ""}`}
                                  onClick={() => {
                                    setSelectedCategory(name);
                                    setCategoryOpen(false);
                                  }}
                                >
                                  {name}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="action-buttons">
                      {/* <button
                        className={`action-btn view ${allSelected ? "enabled-btn-view" : "disabled-btn"}`}
                        onClick={handleViewErrorRecords}
                        disabled={!allSelected}
                      >
                        View Detailed Error Record
                      </button> */}

                      <button
                        className={`action-btn summary ${allSelected ? "enabled-btn-summary" : "disabled-btn"}`}
                        onClick={handleViewSummary}
                        disabled={!allSelected}
                      >
                        View Errors
                      </button>
                    </div>
                  </div>

                  <table className="dataset-table">
                    <thead>
                      <tr>
                        <th>
                          <input type="checkbox" disabled style={{ cursor: "default" }} />
                        </th>
                        <th onClick={() => handleSort("name")}>
                          Dataset Name {renderSortIcon("name")}
                        </th>
                        <th onClick={() => handleSort("errorCount")}>
                          Flagged As Error {renderSortIcon("errorCount")}
                        </th>
                        <th onClick={() => handleSort("errorReprocessed")}>
                          Flagged For Reprocessing {renderSortIcon("errorReprocessed")}
                        </th>
                        <th onClick={() => handleSort("source")}>
                          Dataset Source {renderSortIcon("source")}
                        </th>
                        <th onClick={() => handleSort("lastUpdated")}>
                          Date / Time Stamp {renderSortIcon("lastUpdated")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedDatasets.map((d) => {
                        const datasetKey = d.name || d.datasetName || d.title || "Dataset";
                        const flaggedForReprocess = reprocessMap[datasetKey] ?? 0; // ← live value
                        const fixedCount = fixedMap[datasetKey] ?? 0;

                        return (
                          <tr
                            key={d.id}
                            className={`${selectedDatasets.find((s) => s.id === d.id) ? "row-selected" : ""}`}
                          >
                            <td>
                              <input
                                type="checkbox"
                                checked={selectedDatasets.some((s) => s.id === d.id)}
                                onChange={() => handleCheckboxChange(d)}
                              />
                            </td>
                            <td>{d.name}</td>
                            <td>{d.errorCount}</td>
                            <td className="highlight-green">
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span>{flaggedForReprocess}</span>
                                {fixedCount > 0 && (
                                  <span
                                    title="Records fixed in View Summary"
                                    style={{
                                      fontSize: 12,
                                      padding: "2px 8px",
                                      borderRadius: 999,
                                      border: "1px solid #b7d7b7",
                                      background: "#eaf7ea",
                                      color: "#206a20",
                                      fontWeight: 600,
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {fixedCount} fixed
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>{d.source || ""}</td>
                            <td>{d.lastUpdated}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </>
              )}

            {showErrorRecordsPage && selectedDatasets.length > 0 && (
              <ErrorRecords
                dataset={selectedDatasets[0]}
                records={records.filter((r) => r.datasetId === selectedDatasets[0].id)}
                setRecords={setRecords}
              />
            )}

            {page === "reports" && <Reports records={records} />}

            {selectedSummaryDataset && showSummaryPane && (
              <ViewSummaryPane selectedDataset={selectedSummaryDataset} />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
