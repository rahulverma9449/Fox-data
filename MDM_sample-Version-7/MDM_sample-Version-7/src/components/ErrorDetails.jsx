import React, { useEffect, useRef } from "react";
import "../styles/ErrorDetails.css";

export default function ErrorDetails({
  record,
  editedFields,
  editedReasons,
  handleFieldUpdate,
  handleReasonUpdate,
}) {
  if (!record) return null;

  const reasonOptions = [
    "Need to talk with user",
    "Fix to be handled in the next cycle",
    "Record under investigation",
    "Pending Business Confirmation",
  ];

  const getPlaceholder = (field) => {
    const f = field.toLowerCase();
    if (f.includes("email")) return "example@vw.com";
    if (f.includes("phone")) return "Enter 10 digits only";
    if (f.includes("date")) return "DD/MM/YYYY";
    if (f.includes("address")) return "Address";
    if (f.includes("country name")) return "Enter country (e.g., India)";
    if (f.includes("country code")) return "Enter code (e.g., IN)";
    return "Enter new value";
  };

  const sanitize = (field, value) => {
    const f = field.toLowerCase();
    if (f.includes("phone")) return value.replace(/\D+/g, "");
    if (f.includes("country code"))
      return value.toUpperCase().slice(0, 3).replace(/[^A-Z]/g, "");
    return value;
  };

  const isInvalid = (field, value) => {
    if (!value) return false;
    const f = field.toLowerCase();

    if (f.includes("email")) return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    if (f.includes("phone")) return !/^\d{10}$/.test(value.trim());
    if (f.includes("country name")) return value.trim().length < 2;
    if (f.includes("country code")) return !/^[A-Z]{2,3}$/.test(value.trim());
    return value.trim().length < 3;
  };

  const firstInputRef = useRef(null);
  useEffect(() => {
    if (firstInputRef.current) firstInputRef.current.focus();
  }, []);

  return (
    <div className="error-details">
      <h3 className="title2">
  Error Detail For User:{" "}
  <span className="highlight">
    {record.fields?.["Customer Name"] || "Unknown User"}
  </span>
</h3>


      <table className="details-table2">
        <thead>
          <tr>
            <th className="table-header">Field</th>
            <th className="table-header">Error Message</th>
            <th className="table-header">Old Value</th>
            <th className="table-header">New Value</th>
            <th className="table-header">Reason For Not Fixing</th>
          </tr>
        </thead>
        <tbody>
          {record.errorDetails?.map((err, i) => {
            const fieldName = err.field || "—";
            const newValue = editedFields?.[record.id]?.[fieldName] || "";
            const reasonValue = editedReasons?.[record.id]?.[i] || "";
            const invalid = isInvalid(fieldName, newValue);

            const disableNew = !!reasonValue?.trim();
            const disableReason = !!newValue?.trim();

            const isCountryCode = fieldName.toLowerCase().includes("country code");
            const flagPreview =
              isCountryCode && newValue.length === 2
                ? String.fromCodePoint(
                    ...newValue
                      .toUpperCase()
                      .split("")
                      .map((ch) => 127397 + ch.charCodeAt())
                  )
                : null;

            return (
              <tr key={i}>
                <td className="field-name">{fieldName}</td>
                <td className="error-msg">{err.message}</td>
                <td className="old-value red-bordered-box">{err.oldValue}</td>
                <td>
                  <div className="input-with-flag">
                    <input
                      ref={i === 0 ? firstInputRef : null}
                      type="text"
                      placeholder={getPlaceholder(fieldName)}
                      value={newValue}
                      disabled={disableNew}
                      className={`input ${invalid ? "invalid" : ""}`}
                      onChange={(e) => {
                        const sanitized = sanitize(fieldName, e.target.value);
                        handleFieldUpdate(record.id, fieldName, sanitized, i);
                      }}
                    />
                    {flagPreview && <span className="flag-preview">{flagPreview}</span>}
                  </div>

                  {invalid && (
                    <small className="hint">
                      {fieldName.toLowerCase().includes("email") && " example@vw.com"}
                      {fieldName.toLowerCase().includes("phone") && " Enter 10 digits"}
                      {fieldName.toLowerCase().includes("date") && " DD/MM/YYYY"}
                      {fieldName.toLowerCase().includes("address") && " Address required"}
                      {fieldName.toLowerCase().includes("country name") && " e.g., India"}
                      {fieldName.toLowerCase().includes("country code") && " e.g., IN"}
                    </small>
                  )}
                </td>
                <td>
                  <select
                    className="dropdown-input"
                    disabled={disableReason}
                    value={reasonValue}
                    onChange={(e) =>
                      handleReasonUpdate(record.id, i, e.target.value, fieldName)
                    }
                  >
                    <option value="">Select reason</option>
                    {reasonOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
