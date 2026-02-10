import React, { useMemo, useState } from "react";
import "../styles/FileHistory.css";

export default function FileHistory({ files = [], onBack }) {
  const [sortOrder, setSortOrder] = useState("desc");

  const sortedFiles = useMemo(() => {
    return [...files].sort((a, b) => {
      const dateA = new Date(a.uploadedAt);
      const dateB = new Date(b.uploadedAt);
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });
  }, [files, sortOrder]);

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
  };

  return (
    <div className="import-export-page">
      <div className="dashboard-header">
        <h2 className="content-title2">Import / Export History</h2>
      </div>

      <table className="dataset-table">
        <thead>
          <tr>
            <th>#</th>
            <th>File Name</th>
            <th onClick={toggleSortOrder} className="sortable-header">
              Uploaded DateTime Stamp {sortOrder === "desc" ? "↓" : "↑"}
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedFiles.length > 0 ? (
            sortedFiles.map((file, index) => (
              <tr key={file.id}>
                <td>{index + 1}</td>
                <td>{file.name}</td>
                <td>{file.uploadedAt}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" style={{ textAlign: "center", padding: "20px", color: "#6b7280" }}>
                No file history available.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
