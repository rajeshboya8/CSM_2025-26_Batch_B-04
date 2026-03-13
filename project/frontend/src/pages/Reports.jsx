import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import EmployeeSidebar from "../components/EmployeeSidebar";
import "./Reports.css";

const API_BASE = "http://localhost:4000/api";

export default function Reports() {
  const [certificates, setCertificates] = useState([]);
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

  const downloadReport = async (certificateHash) => {
    try {
      const res = await fetch(`${API_BASE}/verification/report/${certificateHash}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("employeeToken")}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        
        // Create a simple text report (can be enhanced with PDF library)
        const reportText = `
SRIT CERTIFICATE VERIFICATION REPORT
=====================================

Student Information:
- Name: ${data.report.student.name}
- Roll Number: ${data.report.student.rollNumber}
- Branch: ${data.report.student.branch}
- Year of Passing: ${data.report.student.yearOfPassing}

Certificate Information:
- Hash Code: ${data.report.certificate.hash}
- Status: ${data.report.certificate.status}
- Issued At: ${new Date(data.report.certificate.issuedAt).toLocaleString()}
${data.report.certificate.revokedAt ? `- Revoked At: ${new Date(data.report.certificate.revokedAt).toLocaleString()}` : ''}

Verification Details:
- Verified By: Employer ID ${data.report.verification.verifiedBy}
- Verified At: ${new Date(data.report.verification.verifiedAt).toLocaleString()}
- Blockchain Verified: ${data.report.certificate.blockchainVerified ? 'Yes' : 'No'}
- Blockchain Revoked: ${data.report.certificate.blockchainRevoked ? 'Yes' : 'No'}

Report Generated: ${new Date(data.report.timestamp).toLocaleString()}

This is an official verification report from SRIT Certificate Verification System.
        `.trim();

        // Create and download file
        const blob = new Blob([reportText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `SRIT_Verification_Report_${data.report.student.rollNumber}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        alert("Report downloaded successfully!");
      } else {
        alert("Failed to generate report");
      }
    } catch (error) {
      console.error("Failed to download report:", error);
      alert("Failed to download report");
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
        <h1>Download Verification Reports</h1>

        {certificates.length === 0 ? (
          <div className="empty-state">
            <p>No verified certificates available for download.</p>
          </div>
        ) : (
          <div className="reports-list">
            {certificates.map((cert) => (
              <div key={cert.id} className="report-card">
                <div className="report-info">
                  {cert.student ? (
                    <>
                      <h3>{cert.student.name}</h3>
                      <p><strong>Roll Number:</strong> {cert.student.rollNumber}</p>
                      <p><strong>Branch:</strong> {cert.student.branch}</p>
                      <p><strong>Verified:</strong> {new Date(cert.accessedAt).toLocaleDateString()}</p>
                    </>
                  ) : (
                    <p><strong>Hash:</strong> {cert.certificateHash}</p>
                  )}
                </div>
                <button
                  onClick={() => downloadReport(cert.certificateHash)}
                  className="download-btn"
                >
                  📄 Download Report
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
