import React, { useMemo, useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";

import { fetchErrorCounts } from "../../api/errors";   
import "../reports/report.css";

const COLORS = ["#E74C3C", "#3498DB", "#9B59B6"];
const STORAGE_KEY = "vw.fieldCounts.v1";

const FIELD_ORDER = [
  "Country Code incorrect",
  "Country Name incorrect",
  "State incorrect",
];

// Resolve dataset display name
function dsName(d) {
  return d?.name || d?.datasetName || d?.title || d?.id || "Dataset";
}

export default function Reports({ datasets = [] }) {
  const [dataset, setDataset] = useState("");   
  const [backendCounts, setBackendCounts] = useState(null); 
  const [countsStore, setCountsStore] = useState({});       

  // BUILD DROPDOWN LIST
  const datasetNames = useMemo(
    () =>
      (datasets || [])
        .map((d) => dsName(d))
        .filter(Boolean)
        .sort(),
    [datasets]
  );

  // LOAD LOCAL STORAGE
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    setCountsStore(saved);
  }, []);

  // FETCH FROM BACKEND WHEN DATASET CHANGES
  useEffect(() => {
    if (!dataset) return;

    const selected = datasets.find((d) => dsName(d) === dataset);
    if (!selected) return;

    fetchErrorCounts(selected.id)
      .then((res) => setBackendCounts(res))
      .catch(() => setBackendCounts(null));   // fallback mode
  }, [dataset]);

  // PIE DATA PRIORITY:
  // 1) Backend
  // 2) LocalStorage
  // 3) Dashboard errorCount fallback
  const pieData = useMemo(() => {
    if (!dataset) return [];

    // 1️⃣ BACKEND LIVE COUNTS
    if (backendCounts) {
      return FIELD_ORDER.map((k) => ({
        name: k,
        value: backendCounts.fieldBreakdown[k] || 0,
      })).filter((x) => x.value > 0);
    }

    // 2️⃣ LOCALSTORAGE (from ViewErrors)
    const ls = countsStore[dataset];
    if (ls) {
      return FIELD_ORDER.map((k) => ({
        name: k,
        value: ls[k] || 0,
      })).filter((x) => x.value > 0);
    }

    // 3️⃣ DASHBOARD FALLBACK
    const row = datasets.find((d) => dsName(d) === dataset);
    if (row) {
      const total =
        row.flaggedAsError ??
        row.flagged_as_error ??
        row.errorCount ??
        row.errors ??
        0;

      if (total > 0) {
        const cc = Math.ceil(total * 0.45);
        const cn = Math.ceil(total * 0.35);
        const st = total - cc - cn;

        return [
          { name: "Country Code incorrect", value: cc },
          { name: "Country Name incorrect", value: cn },
          { name: "State incorrect", value: st },
        ].filter((x) => x.value > 0);
      }
    }

    return [];
  }, [dataset, backendCounts, countsStore, datasets]);

  // TOTAL ERRORS (backend preferred)
  const totalErrors = backendCounts
    ? backendCounts.totalErrors
    : pieData.reduce((a, b) => a + b.value, 0);

  return (
    <div className="reports">
      {/* HEADER */}
      <header className="reports-header">
        <h2 className="reports-title">Reports</h2>

        <div className="confidential-tag1">CONFIDENTIAL</div>

        <select
          className="reports-select"
          value={dataset}
          onChange={(e) => setDataset(e.target.value)}
        >
          <option value="">Select Dataset Name</option>
          {datasetNames.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>

        <span className="reports-total-pill">
          Total Errors: {totalErrors}
        </span>
      </header>

      {/* CARD */}
      <div className="reports-card">
        <h3 className="reports-card-title">Error Count by Error Messages</h3>
        <p className="reports-card-subtitle">
          {dataset || "Select a dataset"}
          {dataset ? ` • Total Errors: ${totalErrors}` : ""}
        </p>

        <div className="reports-chart-shell">
          {!dataset ? (
            <div className="reports-empty">Please select a dataset.</div>
          ) : pieData.length === 0 ? (
            <div className="reports-empty">
              No error numbers found for <b>{dataset}</b>.
            </div>
          ) : (
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  innerRadius={48}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}

                  <LabelList
                    dataKey="value"
                    position="outside"
                    style={{ fontSize: 14 }}
                  />
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
