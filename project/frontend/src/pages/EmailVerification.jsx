import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./EmailVerification.css";

const API_BASE = "http://localhost:4000/api";

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setStatus("error");
      setMessage("Invalid verification link");
      return;
    }

    verifyEmail(token);
  }, []);

  const verifyEmail = async (token) => {
    try {
      const res = await fetch(`${API_BASE}/auth/employee/verify-email?token=${token}`);
      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage("Email verified successfully! Redirecting to login...");
        setTimeout(() => {
          navigate("/employee/login");
        }, 3000);
      } else {
        setStatus("error");
        setMessage(data.message || "Verification failed");
      }
    } catch (error) {
      setStatus("error");
      setMessage("Failed to verify email. Please try again.");
    }
  };

  return (
    <div className="verification-container">
      <div className="verification-card">
        {status === "verifying" && (
          <div className="verification-status">
            <div className="spinner"></div>
            <h2>Verifying your email...</h2>
            <p>Please wait while we verify your email address.</p>
          </div>
        )}

        {status === "success" && (
          <div className="verification-status success">
            <div className="success-icon">✅</div>
            <h2>Email Verified!</h2>
            <p>{message}</p>
          </div>
        )}

        {status === "error" && (
          <div className="verification-status error">
            <div className="error-icon">❌</div>
            <h2>Verification Failed</h2>
            <p>{message}</p>
            <button onClick={() => navigate("/employee/login")}>
              Go to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
