import React, { useState } from "react";
import { validateFields } from "./ValidationHelpers.jsx";
import { STATUS } from "./data/mockRecords.js";

export default function ErrorRow({ record, onUpdate, highlight }) {
  const [comment, setComment] = useState(record.comment || "");
  const [saved, setSaved] = useState(false);

  // Run validation on all fields
  const errors = validateFields(record.fields || {});

  // === Handle Field Value Change ===
  const handleChange = (field, value) => {
    setSaved(false);
    onUpdate(record.id, field, value);
  };

  // === Handle Comment Change ===
  const handleCommentChange = (e) => {
    setComment(e.target.value);
    setSaved(false);
    onUpdate(record.id, "comment", e.target.value);
  };

  // === Handle Save ===
  const handleSave = () => {
    const hasErrors = Object.keys(errors).length > 0;
    const hasComment = comment.trim() !== "";

    if (!hasErrors) {
      onUpdate(record.id, "status", STATUS.FIXED);
      setSaved(true);
    } else if (hasComment) {
      onUpdate(record.id, "status", STATUS.UNFIXABLE);
      setSaved(true);
    } else {
      alert("⚠ Please fix errors or provide a comment before saving.");
    }
  };

  // === Helper: Render a Field Cell ===
  const renderField = (fieldName, placeholder = "") => {
    const value = record.fields?.[fieldName] || "";
    const error = errors[fieldName];

    return (
      <td>
        <input
          className={`input ${error ? "input-error" : ""}`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => handleChange(fieldName, e.target.value)}
        />
        {error && <small className="field-hint">{error}</small>}
      </td>
    );
  };

  // === Helper: Country Flag Emoji ===
  const getFlagEmoji = (code) => {
    if (!code || code.length < 2) return "";
    try {
      return String.fromCodePoint(
        ...code
          .toUpperCase()
          .split("")
          .map((char) => 127397 + char.charCodeAt())
      );
    } catch {
      return "";
    }
  };

  return (
    <tr className="error-row">
      {/* ID / Highlight */}
      <td>{highlight(record.id)}</td>

      {/* Editable Fields */}
      {renderField("First Name", "Enter first name")}
      {renderField("Last Name", "Enter last name")}
      {renderField("Email", "example@vw.com")}
      {renderField("Phone", "Enter 10 digits")}
      {renderField("Date Of Birth", "DD/MM/YYYY")}
      {renderField("Address", "Address")}
      {renderField("Country Name", "e.g. India")}

      <td className="country-cell">
        <div className="country-code-wrapper">
          {renderField("Country Code", "e.g. IN")}
          <span className="flag-preview">
            {getFlagEmoji(record.fields?.["Country Code"])}
          </span>
        </div>
      </td>

      {/* Metadata */}
      <td>{highlight(record.createdAt || "—")}</td>
      <td>{highlight(record.updatedAt || "—")}</td>

      {/* Comment + Save */}
      <td className="comment-cell">
        <textarea
          className="comment-box"
          value={comment}
          placeholder="Reason / remark..."
          onChange={handleCommentChange}
        />
        <button type="button" className="btn-small" onClick={handleSave}>
          Save
        </button>
        {saved && <span className="saved-label">✔ Saved</span>}
      </td>
    </tr>
  );
}
