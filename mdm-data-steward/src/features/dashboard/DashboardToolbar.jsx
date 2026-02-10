import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export default function DashboardToolbar({
  datasetNames,
  selectedCategory,
  setSelectedCategory,
  canView,
  onViewErrors,
  onViewSummary,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="filter-bar" ref={ref}>
      <div className="filter-group">
        <label>Dataset Name:</label>
        <button className="dropdown-trigger" onClick={() => setOpen((p) => !p)}>
          {selectedCategory}
          <ChevronDown className="dropdown-icon" />
        </button>
        {open && (
          <div className="category-dropdown">
            <ul className="category-list">
              {datasetNames.map((name) => (
                <li key={name}>
                  <button
                    className={`dropdown-item ${
                      selectedCategory === name ? "active" : ""
                    }`}
                    onClick={() => {
                      setSelectedCategory(name);
                      setOpen(false);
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
        <button
          className={`action-btn ${canView ? "" : "disabled-btn"}`}
          onClick={onViewErrors}
          disabled={!canView}
        >
          View Errors
        </button>       
      </div>
    </div>
  );
}
