// src/features/auth/Login.jsx
import React, { useEffect, useState } from "react";
import { authApi } from "../../api/auth";

export default function Login({ onLoggedIn }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    authApi.status().then((res) => {
      if (res?.authenticated) {
        onLoggedIn(res.user);   
      } else {
        setLoading(false);
      }
    }).catch(() => setLoading(false));
  }, [onLoggedIn]);

  async function handleDevLogin() {
    setError("");
    try {
      const res = await authApi.devLogin();
      if (res?.authenticated) {
        onLoggedIn(res.user);    
      } else {
        setError("Dev login failed");
      }
    } catch {
      setError("Dev login failed");
    }
  }

  if (loading)
    return (
      <div style={{
        display: "grid",
        placeItems: "center",
        height: "100vh",
        background: "#0b1d3a",
        color: "#e5e7eb"
      }}>
        Checking session...
      </div>
    );

  return (
    <div style={{
      display: "grid",
      placeItems: "center",
      height: "100vh",
      background: "#0b1d3a"
    }}>
      <div style={{
        background: "#fff",
        padding: 32,
        borderRadius: 16,
        width: 380,
        boxShadow: "0 18px 40px rgba(0,0,0,0.35)"
      }}>
        <h2>Sign in</h2>
        <p style={{ color: "#6b7280" }}>Use company SSO to continue.</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <button
            onClick={() => authApi.ssoLogin()}
            style={{
              padding: "10px 12px",
              borderRadius: 999,
              background: "#0ea5e9",
              color: "#fff",
              border: "1px solid #0284c7"
            }}>
            Continue with SAML SSO
          </button>

          <button
            onClick={handleDevLogin}
            style={{
              padding: "10px 12px",
              borderRadius: 999,
              background: "#fff",
              border: "1px solid #d1d5db"
            }}>
            Dev Login (Local)
          </button>

          {error && (
            <div style={{ color: "#b91c1c" }}>{error}</div>
          )}
        </div>
      </div>
    </div>
  );
}
