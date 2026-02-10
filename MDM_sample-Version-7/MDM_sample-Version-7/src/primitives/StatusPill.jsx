import React from "react";
import "../styles/StatusPill.css";

export default function StatusPill({ status, codes = [] }) {
  return (
    <div className="status-pill-container">
 
      <span className={`pill pill-${status.toLowerCase()}`}>
        {status}
      </span>

     
      {codes.map((code) => (
        <span key={code} className="pill pill-code">
          {code}
        </span>
      ))}
    </div>
  );
}
