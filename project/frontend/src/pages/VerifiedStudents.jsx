import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import EmployeeSidebar from "../components/EmployeeSidebar";
import "./VerifiedStudents.css";

const API_BASE = "http://localhost:4000/api";

export default function VerifiedStudents() {
  const [certificates, setCertificates] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("employeeToken");
    if (!token) {
      navigate("/employee/login");
      return;
    }
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const res = await fetch(`${API_BASE}/verification/my-certificates`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("employeeToken")}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        setCertificates(data.certificates || []);
      }
    } catch (error) {
      console.error("Failed to fetch certificates:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (certificateHash) => {
    try {
      const res = await fetch(`${API_BASE}/verification/search`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("employeeToken")}`
        },
        body: JSON.stringify({ certificateHash })
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedCert(data);
      }
    } catch (error) {
      console.error("Failed to fetch details:", error);
    }
  };

  if (loading) {
    return (
      <div className="employee-layout">
        <EmployeeSidebar />
        <div className="employee-content">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-layout">
      <EmployeeSidebar />
      <div className="employee-content">
        <h1>Previously Verified Students</h1>

        {certificates.length === 0 ? (
          <div className="empty-state">
            <p>No verified certificates yet. Search and verify a student to get started.</p>
          </div>
        ) : (
          <div className="certificates-list">
            {certificates.map((cert) => (
              <div key={cert.id} className="certificate-card">
                <div className="cert-info">
                  {cert.student ? (
                    <>
                      <h3>{cert.student.name}</h3>
                      <p><strong>Roll Number:</strong> {cert.student.rollNumber}</p>
                      <p><strong>Branch:</strong> {cert.student.branch}</p>
                      <p><strong>Year:</strong> {cert.student.yearOfPassing}</p>
                      <p><strong>Status:</strong> 
                        <span className={`status-badge ${cert.student.status?.toLowerCase()}`}>
                          {cert.student.status}
                        </span>
                      </p>
                    </>
                  ) : (
                    <p><strong>Hash:</strong> {cert.certificateHash}</p>
                  )}
                  <p className="verified-date">
                    Verified on: {new Date(cert.accessedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleViewDetails(cert.certificateHash)}
                  className="view-btn"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedCert && (
          <div className="modal-overlay" onClick={() => setSelectedCert(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={() => setSelectedCert(null)}>×</button>
              <h2>Certificate Details</h2>
              {selectedCert.student && (
                <div className="student-details">
                  <p><strong>Name:</strong> {selectedCert.student.name}</p>
                  <p><strong>Roll Number:</strong> {selectedCert.student.rollNumber}</p>
                  <p><strong>Branch:</strong> {selectedCert.student.branch}</p>
                  <p><strong>Year of Passing:</strong> {selectedCert.student.yearOfPassing}</p>
                  <p><strong>Status:</strong> {selectedCert.student.status}</p>
                  <p><strong>Certificate Hash:</strong> {selectedCert.certificate?.hash || "N/A"}</p>
                  <p className="blockchain-confirm">🔗 Blockchain Verified</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
