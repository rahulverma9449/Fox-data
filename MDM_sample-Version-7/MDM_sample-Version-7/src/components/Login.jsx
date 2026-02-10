import React, { useState } from "react";
import "../styles/Login.css";

export default function Login({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("login"); 
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  
  const handleLogin = () => {
    if (!email) return setError("Email is required.");
    if (!password) return setError("Password is required.");

    if (!email.endsWith("@vw.com")) {
      return setError("Only @vw.com email domain is allowed.");
    }

    setError("");
    setLoading(true);

    // Simulate login → then ask OTP
    setTimeout(() => {
      setLoading(false);
      console.log("  Credentials accepted. Requesting OTP for:", email);
      setStep("otp");
    }, 1000);
  };

  // Verify OTP
  const handleOtpSubmit = () => {
    if (!otp) return setError("OTP is required.");
    setError("");
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      console.log("  OTP verified. Login successful:", email);
      onSuccess({ email }); // pass user email to Shell/Profile
    }, 1000);
  };

  // Forgot password → simulate reset
  const handleForgotPassword = () => {
    setStep("reset");
    setError("");
  };

  // Reset password
  const handleResetPassword = () => {
    if (!email) return setError("Enter your registered VW email.");
    setError("");
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      alert(`  Password reset link sent to ${email}`);
      setStep("login");
    }, 1200);
  };

  return (
    <div className="login-page">
      <div className="login-box">
        {/* Header */}
        <div className="login-header">
          <h2 className="login-title"> Data Steward</h2>
          <p className="login-subtitle">
            
            {step === "otp" && "Enter OTP for 2FA"}
            {step === "reset" && "Reset your password"}
          </p>
        </div>

        {/* Login Step */}
        {step === "login" && (
          <div className="login-form">
            <input
              type="email"
              placeholder="Enter VW Email (e.g., user@vw.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
            />

            <button
              className="btn-primary"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Verifying..." : "Next"}
            </button>

            <button
              className="link-btn"
              type="button"
              onClick={handleForgotPassword}
            >
              Forgot Password?
            </button>

            {error && <div className="error-text">{error}</div>}
          </div>
        )}

        {/* OTP Step */}
        {step === "otp" && (
          <div className="login-form">
            <p className="info-text">
               OTP sent to <strong>{email}</strong>
            </p>

            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="input"
            />

            <button
              className="btn-primary"
              onClick={handleOtpSubmit}
              disabled={loading}
            >
              {loading ? "Verifying OTP..." : "Verify OTP"}
            </button>

            <button
              className="link-btn"
              type="button"
              onClick={() => alert(`  OTP resent to ${email}`)}
            >
              Resend OTP
            </button>

            {error && <div className="error-text">{error}</div>}
          </div>
        )}

        {/* Reset Password Step */}
        {step === "reset" && (
          <div className="login-form">
            <input
              type="email"
              placeholder="Enter registered VW Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />

            <button
              className="btn-primary"
              onClick={handleResetPassword}
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <button
              className="link-btn"
              type="button"
              onClick={() => setStep("login")}
            >
              ← Back to Login
            </button>

            {error && <div className="error-text">{error}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
