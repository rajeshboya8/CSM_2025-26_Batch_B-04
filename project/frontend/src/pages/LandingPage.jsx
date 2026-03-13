import React from "react";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="page center">
      <div className="card">
        <h1>SRIT Certificate Verification System</h1>
        <p className="subtitle">
          Tamper-proof blockchain certificates with secure paid verification.
        </p>
        <div className="button-row">
          <button onClick={() => navigate("/institute/login")} className="primary">
            Institute Login
          </button>
          <button onClick={() => navigate("/employee/login")} className="secondary">
            Employer Login
          </button>
        </div>
        <p style={{ textAlign: "center", marginTop: "1rem", color: "#666" }}>
          New employer? <a href="/employee/register" style={{ color: "#667eea", textDecoration: "none" }}>Register here</a>
        </p>
      </div>
    </div>
  );
};

export default LandingPage;

