import React, { useState, useEffect, useMemo } from "react";
import "../styles/ErrorDetailsPage.css";
import { STATUS } from "./data/mockRecords.js";
import ErrorDetails from "./ErrorDetails.jsx";

export default function ErrorDetailsPage({ record, setRecords, onRecordChange }) {
  const [editedFields, setEditedFields] = useState({});
  const [editedReasons, setEditedReasons] = useState({});
  const [confirmedUpdates, setConfirmedUpdates] = useState({});
  const [showAllFields, setShowAllFields] = useState(false);
  const [dataView, setDataView] = useState("");

  if (!record) return null;

  const totalErrorFields = record.errorDetails?.length || 0;
  const allFieldsFilled = record.errorDetails?.every(
    (err) => editedFields?.[record.id]?.[err.field]?.trim()
  );

  const handleFieldUpdate = (recordId, field, newValue) => {
    setEditedFields((prev) => ({
      ...prev,
      [recordId]: { ...prev[recordId], [field]: newValue },
    }));
  };

  const handleReasonUpdate = (recordId, fieldIndex, value, fieldName) => {
    setEditedReasons((prev) => ({
      ...prev,
      [recordId]: { ...prev[recordId], [fieldIndex]: value },
    }));
  };

  const handleReprocessErrorTable = () => {
    if (!allFieldsFilled) {
      alert("Please fill all editable fields before Re-Processing.");
      return;
    }

    const updates = {};
    Object.entries(editedFields[record.id] || {}).forEach(([key, val]) => {
      if (val && val.trim() !== "") updates[key] = val.trim();
    });

    const timestamp = new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const updatedRecord = {
      ...record,
      fields: { ...record.fields, ...updates },
      status: STATUS.READY_FOR_REPROCESS,
      updatedAt: timestamp,
    };

    setRecords((prev) => prev.map((r) => (r.id === record.id ? updatedRecord : r)));
    setConfirmedUpdates(updates);
    setEditedFields({});
    setEditedReasons({});
    if (onRecordChange) onRecordChange(updatedRecord);
  };

  const getFilteredFields = useMemo(() => {
    const allFields = Object.entries(record.fields || {});
    const updatedKeys = Object.keys(confirmedUpdates);
    let result = [];

    switch (dataView) {
      case "rest":
        result = allFields.filter(([key]) => !updatedKeys.includes(key));
        break;
      case "recent":
        result = allFields.filter(([key]) => updatedKeys.includes(key));
        break;
      case "both":
      default:
        const updatedFields = allFields.filter(([key]) => updatedKeys.includes(key));
        const remainingFields = allFields.filter(([key]) => !updatedKeys.includes(key));
        result = [...updatedFields, ...remainingFields];
        break;
    }

    return result;
  }, [record, confirmedUpdates, dataView]);

  return (
    <div className="error-details-page">
      <div className="error-details-wrapper">
        <ErrorDetails
          record={record}
          editedFields={editedFields}
          editedReasons={editedReasons}
          handleFieldUpdate={handleFieldUpdate}
          handleReasonUpdate={handleReasonUpdate}
        />
      </div>

      <div className="actions">
        <button
          className={`reprocess-btn ${allFieldsFilled ? "enabled" : "disabled"}`}
          disabled={!allFieldsFilled}
          onClick={handleReprocessErrorTable}
        >
          Re-Process
        </button>

        <button
          className={`save-btn ${
            Object.keys(editedFields[record.id] || {}).length > 0 ? "enabled" : "disabled"
          }`}
          disabled={Object.keys(editedFields[record.id] || {}).length === 0}
          onClick={handleReprocessErrorTable}
        >
          Save
        </button>
      </div>

      <div className="data-view-filter">
        <label htmlFor="dataView" className="data-view-label">
          Do you want to see the:
        </label>
        <select
          id="dataView"
          className="data-view-select"
          value={dataView}
          onChange={(e) => {
            setDataView(e.target.value);
            setShowAllFields(true);
          }}
        >
          <option value="">Select view</option>
          <option value="rest">Rest of the Data</option>
          <option value="recent">Recently Updated Data</option>
          <option value="both">Both</option>
        </select>
      </div>

      {showAllFields && getFilteredFields.length > 0 ? (
        <div className="scroll-container">
          <table className="sub-table fullwidth">
            <thead>
              <tr>
                <th>Data Field</th>
                <th>Value</th>
                <th>Updated Date/Time Stamp</th>
              </tr>
            </thead>
            <tbody>
              {getFilteredFields.map(([key, value]) => {
                const isUpdated = !!confirmedUpdates[key];
                const showFlag =
                  key === "Country Code" &&
                  record.fields["Country Code"] &&
                  /^[A-Z]{2}$/.test(record.fields["Country Code"]);

                return (
                  <tr
                    key={key}
                    className={isUpdated ? "highlighted-green" : "highlighted-default"}
                  >
                    <td>{key}</td>
                    <td className="red-bordered-box">
                      {isUpdated ? confirmedUpdates[key] : value}
                      {showFlag && (
                        <span
                          className="country-flag"
                          style={{
                            marginLeft: "6px",
                            fontSize: "1.2rem",
                          }}
                        >
                          {String.fromCodePoint(
                            ...record.fields["Country Code"]
                              .toUpperCase()
                              .split("")
                              .map((char) => 127397 + char.charCodeAt())
                          )}
                        </span>
                      )}
                    </td>
                    <td className="timestamp-cell">
                      {isUpdated ? record.updatedAt : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="no-data-placeholder"></div>
      )}
    </div>
  );
}
