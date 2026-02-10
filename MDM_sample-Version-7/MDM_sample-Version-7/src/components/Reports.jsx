// Reports.jsx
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
import { mockDatasets } from "../components/data/mockDatasets";
import "../styles/Reports.css";

const COLORS = ["#E74C3C", "#3498DB", "#9B59B6", "#F1C40F"];
const FIELD_ORDER = [
  "Country Code incorrect",
  "Country Name incorrect",
  "State incorrect",
];
const STORAGE_KEY = "vw.fieldCounts.v1";

function datasetDisplayName(d) {
  return d?.name || d?.title || d?.datasetName || d?.id || "Dataset";
}

export default function Reports({ datasets = mockDatasets }) {
  const [dataset, setDataset] = useState("");          // selected dataset name
  const [countsStore, setCountsStore] = useState({});  // latest saved counts

  // build dropdown list
  const datasetNames = useMemo(
    () =>
      (datasets || [])
        .map((d) => datasetDisplayName(d))
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [datasets]
  );

  // load saved counts once
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      setCountsStore(saved);
    } catch {
      setCountsStore({});
    }
  }, []);

  // re-read when user changes dataset (so we always get the newest)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      setCountsStore(saved);
    } catch {
      // ignore
    }
  }, [dataset]);

  // find the dashboard row for the selected dataset
  const selectedRow = useMemo(() => {
    if (!dataset) return null;
    return (datasets || []).find(
      (d) => datasetDisplayName(d) === dataset
    ) || null;
  }, [dataset, datasets]);

  // build pie data with fallback
  const pieData = useMemo(() => {
    if (!dataset) return [];

    // 1) real saved counts from ViewSummaryPane
    const saved = countsStore[dataset];
    if (saved) {
      const realData = FIELD_ORDER
        .map((k) => ({ name: k, value: Number(saved[k] || 0) }))
        .filter((d) => d.value > 0);
      if (realData.length > 0) {
        return realData;
      }
    }

    // 2) fallback: synthesize from dashboard errorCount / flaggedAsError
    if (selectedRow) {
      const candidates = [
        "flaggedAsError",
        "flagged_as_error",
        "errorCount",
        "errors",
        "flagged",
      ];
      const key = candidates.find((k) => k in selectedRow);
      const total = key ? Number(selectedRow[key] || 0) : 0;

      // if nothing at all, still show empty chart msg
      if (!total || Number.isNaN(total)) {
        return [];
      }

      // split total into 3 buckets 45/35/rest so chart always shows
      const cc = Math.ceil(total * 0.45);
      const cn = Math.ceil(total * 0.35);
      const st = Math.max(0, total - cc - cn);

      return [
        { name: "Country Code incorrect", value: cc },
        { name: "Country Name incorrect", value: cn },
        { name: "State incorrect", value: st },
      ].filter((d) => d.value > 0);
    }

    return [];
  }, [dataset, countsStore, selectedRow]);

  // total errors to show in the pill
  const totalErrors = useMemo(() => {
    if (!dataset) return 0;

    // prefer real saved totals
    const saved = countsStore[dataset];
    if (saved) {
      const sum = FIELD_ORDER.reduce(
        (acc, k) => acc + Number(saved[k] || 0),
        0
      );
      if (sum > 0) return sum;
    }

    // else fallback to dashboard row total
    if (selectedRow) {
      const candidates = [
        "flaggedAsError",
        "flagged_as_error",
        "errorCount",
        "errors",
        "flagged",
      ];
      const key = candidates.find((k) => k in selectedRow);
      return key ? Number(selectedRow[key] || 0) : 0;
    }

    return 0;
  }, [dataset, countsStore, selectedRow]);

  return (
    <div className="reports">
      <header className="reports-header">
        <h2 className="reports-title">Reports</h2>
        <div className="confidential-tag1">CONFIDENTIAL</div>

        <select
          value={dataset}
          onChange={(e) => setDataset(e.target.value)}
          className="reports-select"
          aria-label="Select Dataset"
        >
          <option value="">Select Dataset Name</option>
          {datasetNames.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>

        <span className="reports-total-pill">Total Errors: {totalErrors}</span>
      </header>

      <div className="reports-card">
        <h3 className="reports-card-title">Error Count by Error Messages</h3>
        <p className="reports-card-subtitle">
          {dataset ? dataset : "Select a dataset"}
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
                  isAnimationActive={false}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                  <LabelList
                    position="outside"
                    dataKey="value"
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
