import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

// Helper to load Razorpay script once
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const EmployeeDashboard = () => {
  const [hashInput, setHashInput] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [myCertificates, setMyCertificates] = useState([]);
  const [paying, setPaying] = useState(false);
  const [certificateDetails, setCertificateDetails] = useState(null);

  const token = localStorage.getItem("employeeToken");

  const authHeaders = {
    Authorization: `Bearer ${token}`
  };

  const loadMyCertificates = async () => {
    try {
      const res = await axios.get(`${API_BASE}/verification/my-certificates`, {
        headers: authHeaders
      });
      setMyCertificates(res.data.certificates || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) {
      loadMyCertificates();
    }
  }, []);

  const fetchCertificateAndAccess = async (hash) => {
    const res = await axios.post(
      `${API_BASE}/verification/search`,
      { certificateHash: hash },
      { headers: authHeaders }
    );
    setSearchResult(res.data);
    if (res.data.status === "access_granted") {
      setCertificateDetails({
        hash,
        rollNumber: res.data.certificate.rollNumber,
        yearOfPassing: res.data.certificate.yearOfPassing,
        issuedAt: res.data.certificate.issuedAt
      });
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setSearchResult(null);
    setCertificateDetails(null);
    setLoading(true);
    try {
      await fetchCertificateAndAccess(hashInput);
    } catch (err) {
      setError(err.response?.data?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePayAndVerify = async () => {
    try {
      setError("");
      setPaying(true);
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setError("Failed to load Razorpay SDK. Please try again.");
        setPaying(false);
        return;
      }

      // Create order on backend
      const orderRes = await axios.post(
        `${API_BASE}/verification/create-order`,
        { certificateHash: hashInput },
        { headers: authHeaders }
      );

      const { orderId, amount, currency, keyId } = orderRes.data;

      const options = {
        key: keyId,
        amount,
        currency,
        name: "SRIT Certificate Verification",
        description: "One-time certificate verification fee",
        order_id: orderId,
        handler: async function (response) {
          try {
            // Verify payment on backend
            await axios.post(
              `${API_BASE}/verification/verify-payment`,
              {
                certificateHash: hashInput,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature
              },
              { headers: authHeaders }
            );

            // Reload certificate access + list
            await fetchCertificateAndAccess(hashInput);
            await loadMyCertificates();
          } catch (err) {
            setError(
              err.response?.data?.message ||
                "Payment verified on Razorpay but backend update failed."
            );
          } finally {
            setPaying(false);
          }
        },
        prefill: {
          email: "" // optionally fill with employee email if stored in frontend state
        },
        theme: {
          color: "#4f46e5"
        }
      };

      const rz = new window.Razorpay(options);
      rz.on("payment.failed", function () {
        setError("Payment failed or was cancelled.");
        setPaying(false);
      });
      rz.open();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to start payment");
      setPaying(false);
    }
  };

  const handleViewFromHistory = async (hash) => {
    setHashInput(hash);
    setError("");
    setLoading(true);
    try {
      await fetchCertificateAndAccess(hash);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load certificate");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="topbar">
        <h2>Employer Dashboard</h2>
      </header>
      <div className="content two-column">
        <section className="card">
          <h3>Search & Verify New Student</h3>
          <form onSubmit={handleSearch} className="form">
            <label>
              Certificate Hash Code
              <input
                type="text"
                value={hashInput}
                onChange={(e) => setHashInput(e.target.value)}
                placeholder="0x..."
                required
              />
            </label>
            <button type="submit" className="primary" disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
          {error && <div className="error">{error}</div>}
          {searchResult && (
            <div className="result" style={{ marginTop: 12 }}>
              {searchResult.status === "access_granted" ? (
                <div className="success">
                  <h4>Certificate Verified</h4>
                  <p>On-chain record exists and you have already paid.</p>
                </div>
              ) : (
                <div className="warning">
                  <h4>Payment Required</h4>
                  <p>You need to complete payment to view full certificate details.</p>
                  <button
                    className="primary"
                    style={{ marginTop: 8 }}
                    onClick={handlePayAndVerify}
                    disabled={paying}
                  >
                    {paying ? "Processing payment..." : "Pay & Verify"}
                  </button>
                </div>
              )}
            </div>
          )}
          {certificateDetails && (
            <div className="card" style={{ marginTop: 16 }}>
              <h4>Certificate Details (Read-only)</h4>
              <p>
                <strong>Hash Code:</strong> Hidden
              </p>
              <p>
                <strong>Roll Number:</strong> {certificateDetails.rollNumber}
              </p>
              <p>
                <strong>Year of Passing:</strong> {certificateDetails.yearOfPassing}
              </p>
              <p>
                <strong>On-chain Issued At:</strong>{" "}
                {new Date(certificateDetails.issuedAt * 1000).toLocaleString()}
              </p>
              <p className="info">
                Blockchain verification success: this record exists on the Ethereum
                network.
              </p>
            </div>
          )}
        </section>
        <section className="card">
          <h3>Previously Verified Students</h3>
              {myCertificates.length === 0 ? (
            <p>No certificates verified yet.</p>
          ) : (
            <ul className="list">
              {myCertificates.map((c) => (
                <li key={c._id}>
                  <span>Hidden</span>
                  <button
                    className="secondary"
                    style={{ marginLeft: 8, padding: "4px 10px", fontSize: 12 }}
                    onClick={() => handleViewFromHistory(c.certificateHash)}
                  >
                    View
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default EmployeeDashboard;


