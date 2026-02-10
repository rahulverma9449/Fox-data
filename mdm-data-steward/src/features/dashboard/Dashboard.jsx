import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { datasetsApi } from "../../api/datasets";
import { setReprocessCount } from "../../utils/syncReprocessingStatus";
import useReprocessAndFixedCounts from "../../hooks/useReprocessAndFixedCounts";
import { useDashboardUpdater } from "../../hooks/useDashboardUpdater";
import DatasetTable from "./DatasetTable.jsx";
import "../dashboard/Dashboard.css";

const FIXED_MAP_KEY = "vw:fixedMap";

function resetFixedMap() {
  try {
    localStorage.removeItem(FIXED_MAP_KEY);
  } catch {}
}

export default function Dashboard({ onOpenErrors }) {
  const [datasets, setDatasets] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedDatasets, setSelectedDatasets] = useState([]);

  const didZeroRef = useRef(false);
  const ddRef = useRef(null);

  useDashboardUpdater(setDatasets);

  useEffect(() => {
    (async () => {
      try {
        const list = await datasetsApi.list();
        const arr = Array.isArray(list) ? list : [];
        setDatasets(arr);
      } catch {
        setDatasets([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (didZeroRef.current) return;
    if (!datasets.length) return;

    datasets.forEach((ds) => {
      if (ds?.name) setReprocessCount(ds.name, 0);
    });

    resetFixedMap();
    didZeroRef.current = true;
  }, [datasets]);

  const datasetNames = useMemo(() => {
    const names = (datasets || [])
      .map((d) => d?.name)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    return ["All", ...names];
  }, [datasets]);

  const { reprocessMap, fixedMap } = useReprocessAndFixedCounts(datasets);

  const handleViewErrors = () => {
    if (!selectedDatasets.length) {
      alert("Please select a dataset first.");
      return;
    }

    const chosen = selectedDatasets[0];

    const datasetId =
      chosen.id || chosen.dataset_id || chosen.key || chosen.slug || chosen.name;

    const datasetName = chosen.name || "Selected Dataset";

    if (!datasetId) {
      alert("Unable to open errors – dataset id missing.");
      return;
    }

    onOpenErrors?.({ datasetId, datasetName });
  };

  const handleSelectCategory = (name) => {
    setSelectedCategory(name);
    setDropdownOpen(false);
  };

  useEffect(() => {
    if (!dropdownOpen) return;

    const onClick = (e) => {
      if (!ddRef.current) return;
      if (!ddRef.current.contains(e.target)) setDropdownOpen(false);
    };

    const onKey = (e) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdownOpen]);

  return (
    <div className="content-card full-ui">
      <div className="header-row">
        <h2 className="content-title">Dataset Dashboard</h2>
        <div className="confidential-tag">CONFIDENTIAL</div>
      </div>

      <div className="filter-bar" style={{ position: "relative" }} ref={ddRef}>
        <div className="filter-group">
          <label>Dataset Name:</label>

          <button
            className="dropdown-trigger"
            onClick={() => setDropdownOpen((p) => !p)}
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
          >
            {selectedCategory}
            <ChevronDown style={{ width: 14, height: 14 }} />
          </button>

          {dropdownOpen && (
            <div className="category-dropdown">
              <ul
                className="category-list"
                role="listbox"
                style={{ maxHeight: 260, overflowY: "auto" }}
              >
                {datasetNames.map((name) => (
                  <li key={name}>
                    <button
                      className={`dropdown-item ${
                        selectedCategory === name ? "active" : ""
                      }`}
                      onClick={() => handleSelectCategory(name)}
                      role="option"
                      aria-selected={selectedCategory === name}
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
          <button
            className={`action-btn ${
              selectedDatasets.length ? "" : "disabled-btn"
            }`}
            onClick={handleViewErrors}
            disabled={!selectedDatasets.length}
          >
            View Errors
          </button>
        </div>
      </div>

      <DatasetTable
        allDatasets={datasets}
        selectedCategory={selectedCategory}
        selectedDatasets={selectedDatasets}
        setSelectedDatasets={setSelectedDatasets}
        reprocessMap={reprocessMap}
        fixedMap={fixedMap}
      />
    </div>
  );
}
