// src/components/DatasetSelection.jsx
import React, { useState } from "react";
import { Search, Trash2, Eye, Download } from "lucide-react";
import "../styles/DatasetSelection.css";

const mockDatasets = [
  { id: 1, name: "Customer Records", rows: 1200 },
  { id: 2, name: "Sales Transactions", rows: 5300 },
  { id: 3, name: "Product Catalog", rows: 850 },
];

export default function DatasetSelection({ onView, onDelete, onExport }) {
  const [query, setQuery] = useState("");
  const [sortField, setSortField] = useState("id");
  const [sortOrder, setSortOrder] = useState("asc");
  const [selected, setSelected] = useState([]);

  const filtered = mockDatasets
    .filter((d) => d.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => {
      const fieldA = a[sortField];
      const fieldB = b[sortField];
      if (fieldA < fieldB) return sortOrder === "asc" ? -1 : 1;
      if (fieldA > fieldB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  // default handlers if parent didn't pass them
  const handleView = (d) => onView ? onView(d) : alert(`Viewing: ${d.name}`);
  const handleExport = (d) => {
    if (onExport) return onExport(d);
    // default CSV
    const header = ["id", "name", "rows"];
    const row = [d.id, d.name, d.rows];
    const csv = [header.join(","), row.join(",")].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${d.name.replace(/\s+/g, "_")}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };
  const handleDelete = (d) => {
    if (onDelete) return onDelete(d);
    if (window.confirm(`Delete dataset "${d.name}"?`)) {
      alert("Deleted (demo)");
    }
  };

  return (
    <div className="dataset-container">
      {/* Search bar */}
      <div className="search-bar">
        <div className="search-icon-wrap">
          <Search className="search-icon" />
        </div>
        <input
          className="input"
          placeholder="Search datasets..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button className="btn-secondary" onClick={() => setQuery("")}>
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <table className="table">
        <thead>
          <tr>
            <th></th>
            <th onClick={() => toggleSort("id")} className="sortable">
              ID {sortField === "id" && (sortOrder === "asc" ? "↑" : "↓")}
            </th>
            <th onClick={() => toggleSort("name")} className="sortable">
              Dataset Name {sortField === "name" && (sortOrder === "asc" ? "↑" : "↓")}
            </th>
            <th onClick={() => toggleSort("rows")} className="sortable">
              Rows {sortField === "rows" && (sortOrder === "asc" ? "↑" : "↓")}
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((d) => (
            <tr
              key={d.id}
              className={selected.includes(d.id) ? "row-selected" : ""}
            >
              <td>
                <input
                  type="checkbox"
                  checked={selected.includes(d.id)}
                  onChange={() => toggleSelect(d.id)}
                />
              </td>
              <td>{d.id}</td>
              <td>{d.name}</td>
              <td>{d.rows}</td>
              <td className="action-buttons">
                <button className="btn-icon" onClick={() => handleView(d)} title="View">
                  <Eye className="h-4 w-4" /> <span>View</span>
                </button>
                <button className="btn-icon" onClick={() => handleExport(d)} title="Export">
                  <Download className="h-4 w-4" /> <span>Export</span>
                </button>
                <button className="btn-icon delete" onClick={() => handleDelete(d)} title="Delete">
                  <Trash2 className="h-4 w-4" /> <span>Delete</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
