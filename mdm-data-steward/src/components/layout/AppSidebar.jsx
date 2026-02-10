
import React from "react";
import vwLogo from "../../assets/volkwagen logo2.webp";
 

export default function AppSidebar({ page, setPage }){
  const nav = [
    { id: "dashboard", label: "Dataset Dashboard" },
    { id: "reports", label: "Reports" }
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <img src={vwLogo} alt="Volkswagen Logo" className="vw-logo" />
        <span className="app-title">Data Steward UI</span>
      </div>
      <nav className="sidebar-nav">
        {nav.map(n => (
          <button key={n.id}
            onClick={() => setPage(n.id)}
            className={`sidebar-btn ${page === n.id ? "active" : ""}`}>
            {n.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
