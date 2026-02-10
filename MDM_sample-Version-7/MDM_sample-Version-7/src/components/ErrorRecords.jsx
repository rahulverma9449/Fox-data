import React, { useState, useEffect, useRef } from "react";
import "../styles/ErrorRecords.css";
import ErrorDetailsPage from "./ErrorDetailsPage.jsx";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function ErrorRecords({ dataset, records, setRecords }) {
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [leftWidth, setLeftWidth] = useState(55);
  const [detailsVisible, setDetailsVisible] = useState(true);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const containerRef = useRef(null);

  useEffect(() => {
    if (records && records.length > 0) {
      setSelectedRecord(records[0]);
      setDetailsVisible(true);
    }
  }, [records]);

  // === Resizable Split View ===
  const startResizing = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const containerWidth = containerRef.current.offsetWidth;

    const onMouseMove = (e) => {
      const deltaX = e.clientX - startX;
      let newLeftWidth =
        ((leftWidth / 100) * containerWidth + deltaX) / containerWidth * 100;
      if (newLeftWidth < 35) newLeftWidth = 35;
      if (newLeftWidth > 70) newLeftWidth = 70;
      setLeftWidth(newLeftWidth);
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  const handleRowClick = (record) => {
    setSelectedRecord(record);
    setDetailsVisible(true);
  };

  // === Count number of incorrect fields dynamically ===
  const getDynamicErrorCount = (record) => {
    if (!record?.errorDetails) return 0;
    return record.errorDetails.length;
  };

  // === Human-friendly error message for each record ===
  const getErrorMessage = (record) => {
    if (!record || !record.errorDetails) return record.errorMessage || "—";

    const fields = record.errorDetails.map((e) => e.field);
    if (fields.length > 1) return "Multiple data fields incorrect";

    const field = fields[0]?.toLowerCase() || "";
    if (field.includes("country name")) return "Country Name incorrect";
    if (field.includes("country code")) return "Country Code incorrect";
    if (field.includes("email")) return "Email incorrect";
    if (field.includes("phone")) return "Phone incorrect";
    if (field.includes("dealer")) return "Dealer Code incorrect";
    if (field.includes("city")) return "City incorrect";
    return record.errorMessage || "—";
  };

  // === Sorting Logic ===
  const sortedRecords = [...records].sort((a, b) => {
    if (!sortConfig.key) return 0;

    let aVal, bVal;
    if (sortConfig.key === "pk") {
      aVal = a.fields["Customer Name"]?.toLowerCase() || "";
      bVal = b.fields["Customer Name"]?.toLowerCase() || "";
    } else if (sortConfig.key === "errors") {
      aVal = getDynamicErrorCount(a);
      bVal = getDynamicErrorCount(b);
    } else if (sortConfig.key === "message") {
      aVal = getErrorMessage(a).toLowerCase();
      bVal = getErrorMessage(b).toLowerCase();
    } else if (sortConfig.key === "timestamp") {
      aVal = a.fields["Last Updated"] || "";
      bVal = b.fields["Last Updated"] || "";
    }

    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction:
        prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ChevronDown className="sort-icon muted" />;
    }
    return sortConfig.direction === "asc" ? (
      <ChevronUp className="sort-icon" />
    ) : (
      <ChevronDown className="sort-icon" />
    );
  };

  return (
    <div className="app-shell" ref={containerRef}>
      {/* === Left Table === */}
      <div className="records-list" style={{ width: `${leftWidth}%` }}>
        <div className="header-bar">
          <h2>Error Records: {dataset?.name || "Unknown Dataset"}</h2>
        </div>

        <div>
          <table className="records-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("pk")}>
                  Customer Name {renderSortIcon("pk")}
                </th>
                <th onClick={() => handleSort("errors")}>
                  Total Error(s) {renderSortIcon("errors")}
                </th>
                <th onClick={() => handleSort("message")}>
                  Error Message {renderSortIcon("message")}
                </th>
                <th onClick={() => handleSort("timestamp")}>
                  Updated Date/Time Stamp {renderSortIcon("timestamp")}
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedRecords.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => handleRowClick(r)}
                  className={selectedRecord?.id === r.id ? "selected" : ""}
                >
                  <td>{r.fields["Customer Name"] || "—"}</td>
                  <td>{getDynamicErrorCount(r)}</td>
                  <td>{getErrorMessage(r)}</td>
                  <td>{r.fields["Last Updated"] || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Divider */}
      <div className="divider" onMouseDown={startResizing}></div>

      {/* === Right Panel === */}
      <div className="details-panel" style={{ width: `${100 - leftWidth}%` }}>
        {detailsVisible && selectedRecord && (
          <ErrorDetailsPage record={selectedRecord} setRecords={setRecords} />
        )}
      </div>
    </div>
  );
}
