// src/pages/FixError.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/FixError.css";

// === Mock Record (demo) ===
const mockRecord = {
  id: "ERR-2024-001234",
  dataset: "customer-data-q4",
  createdAt: "2024-09-19 14:30:25",
  updatedAt: "2024-09-19 15:45:12",
  status: "ERROR",
  fields: {
    name: "John Doe",
    email: "invalid-email@", // invalid
    phone: "", // missing
    birth_date: "32/13/1990", // invalid date
    age: "25",
  },
  errors: [
    {
      field: "email",
      severity: "high",
      message: "Email format validation failed. Expected format: user@domain.com",
      code: "INVALID_EMAIL",
    },
    {
      field: "birth_date",
      severity: "medium",
      message: "Date format is invalid. Expected format: DD/MM/YYYY",
      code: "INVALID_DATE",
    },
    {
      field: "phone",
      severity: "high",
      message: "Phone number is required but missing",
      code: "MISSING_REQUIRED",
    },
  ],
};

function FixError() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(mockRecord.fields);
  const [status, setStatus] = useState(mockRecord.status);
  const [comment, setComment] = useState("");

  // === Validation Rules ===
  const validators = {
    email: (val) => /\S+@\S+\.\S+/.test(val),
    phone: (val) => val.trim().length >= 8,
    birth_date: (val) => /^\d{2}\/\d{2}\/\d{4}$/.test(val),
    name: (val) => val.trim().length > 0,
    age: (val) => !isNaN(val) && parseInt(val) > 0,
  };

  const failedErrors = mockRecord.errors.filter(
    (err) => !validators[err.field](formData[err.field] || "")
  );

  // Auto-update status → ERROR → FIXED
  useEffect(() => {
    if (failedErrors.length === 0 && status === "ERROR") {
      setStatus("FIXED");
    }
  }, [formData]);

  // === Actions ===
  const handleSave = () => {
    if (status === "READY_FOR_REPROCESS" && failedErrors.length > 0) {
      alert("Please fix all errors before marking as READY_FOR_REPROCESS.");
      return;
    }
    if (status === "UNFIXABLE" && !comment.trim()) {
      alert("⚠️ Please provide a reason for marking as UNFIXABLE.");
      return;
    }
    console.log("Record Saved:", { id, formData, status, comment });
    navigate("/error-records");
  };

  const handleReprocess = () => {
    if (failedErrors.length > 0) {
      alert("⚠️ Fix all errors before reprocessing.");
      return;
    }
    setStatus("READY_FOR_REPROCESS");
    alert("♻️ Record marked for reprocessing");
  };

  const handleUnfixable = () => {
    if (!comment.trim()) {
      alert("⚠️ Please provide a reason for marking as UNFIXABLE.");
      return;
    }
    setStatus("UNFIXABLE");
    alert("🚫 Record marked as Unfixable");
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      console.log( id);
      navigate("/error-records");
    }
  };

  return (
    <div className="fixerror-container">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <span onClick={() => navigate("/error-records")}>Back to List</span> /{" "}
        <b>Error Record Detail</b>
      </nav>

      <h2 className="page-title">Record ID: {mockRecord.id}</h2>

      {/* Record Info */}
      <div className="section-title">Record Information</div>
      <div className="record-info">
        <div><strong>ID:</strong> {mockRecord.id}</div>
        <div><strong>Dataset:</strong> {mockRecord.dataset}</div>
        <div><strong>Created:</strong> {mockRecord.createdAt}</div>
        <div><strong>Updated:</strong> {mockRecord.updatedAt}</div>
        <div>
          <strong>Status:</strong>{" "}
          <span className={`status-pill ${status.toLowerCase()}`}>{status}</span>
        </div>
        <div><strong>User:</strong> Current User</div>
      </div>

      {/* Validation Errors */}
      <div className="section-title">Validation Errors</div>
      <table className="error-table">
        <thead>
          <tr>
            <th>Field</th>
            <th>Severity</th>
            <th>Message</th>
            <th>Code</th>
          </tr>
        </thead>
        <tbody>
          {mockRecord.errors.map((err) => (
            <tr key={err.code}>
              <td>{err.field}</td>
              <td className={`severity ${err.severity}`}>{err.severity}</td>
              <td>{err.message}</td>
              <td>{err.code}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Editable Fields */}
      <div className="section-title">Edit Field Values</div>
      <div className="edit-fields">
        {Object.entries(formData).map(([field, value]) => (
          <div className="field-group" key={field}>
            <label>{field}</label>
            <input
              type="text"
              value={value}
              className={!validators[field](value || "") ? "input-error" : ""}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, [field]: e.target.value }))
              }
            />
          </div>
        ))}
      </div>

      {/* Comment */}
      <div className="comment-box">
        <label>Add Comments</label>
        <textarea
          rows={3}
          placeholder="Add comments about the fixes or why this record cannot be corrected..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

      {/* Actions */}
      <div className="actions">
        <button className="btn-primary" onClick={handleSave}>
          Save Changes
        </button>
        <button className="btn-secondary" onClick={handleReprocess}>
          Mark for Reprocessing
        </button>
        <button className="btn-danger" onClick={handleUnfixable}>
          Mark as Cannot Fix
        </button>
        <button className="btn-danger-outline" onClick={handleDelete}>
          Delete Record
        </button>
        <button className="btn-secondary" onClick={() => navigate("/error-records")}>
          Back to List
        </button>
      </div>
    </div>
  );
}

export default FixError;
