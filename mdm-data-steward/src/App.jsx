// src/App.jsx
import React, { useEffect, useState } from "react";
import "./styles/global.css";
import AppSidebar from "./components/layout/AppSidebar.jsx";
import Dashboard from "./features/dashboard/Dashboard.jsx";
import Reports from "./features/reports/Reports.jsx";
import ViewError from "./features/errors/ViewError.jsx";
import { authApi } from "./api/auth"; // kept for future real SSO

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [selectedDataset, setSelectedDataset] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await authApi.status();

        if (res?.authenticated) {
          // User is authenticated from backend
          setUser(res.user || { name: "VW PKI User" });
        } else {
          // SSO disabled for now – just use demo user
          setUser({ name: "VW PKI User" });
        }
      } catch (err) {
        // On any error, still show demo user so UI works
        setUser({ name: "VW PKI User" });
      }
    })();
  }, []);

  // While deciding the user, render nothing (prevents flicker)
  if (!user) return null;

  const openErrorsPage = (datasetObj) => {
    setSelectedDataset(datasetObj || null);
    setPage("errors");
  };

  const goBackToDashboard = () => setPage("dashboard");

  return (
    <div className="app-shell">
      <AppSidebar page={page} setPage={setPage} />

      <main className="main">
        <section className="content">
          {page === "dashboard" && (
            <Dashboard onOpenErrors={openErrorsPage} />
          )}

          {page === "errors" && (
            <ViewError
              initialDataset={selectedDataset}
              onBack={goBackToDashboard}
            />
          )}

          {page === "reports" && <Reports />}
        </section>
      </main>
    </div>
  );
}
