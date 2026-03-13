import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmployeeSidebar from '../components/EmployeeSidebar';
import './EmployeeViewCertificate.css';

const API_BASE = 'http://localhost:4000/api';

export default function EmployeeViewCertificate() {
  const { temporaryHash } = useParams();
  const navigate = useNavigate();
  const [certificateData, setCertificateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCertificate();
  }, [temporaryHash]);

  const fetchCertificate = async () => {
    try {
      const token = localStorage.getItem('employeeToken');
      const response = await fetch(`${API_BASE}/certificate-requests/access/${temporaryHash}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to access certificate');
      }

      const data = await response.json();
      setCertificateData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const [storeLoading, setStoreLoading] = useState(false);
  const [storeMessage, setStoreMessage] = useState('');

  const handleStoreCertificate = async () => {
    if (!certificateData?.access?.temporaryHash) return setStoreMessage('No temporary hash available');
    setStoreLoading(true);
    setStoreMessage('');
    try {
      const token = localStorage.getItem('employeeToken');
      const res = await fetch(`${API_BASE}/verification/store`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ temporaryHash: certificateData.access.temporaryHash })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Failed to store certificate');
      setStoreMessage('Certificate stored to employer DB');
    } catch (err) {
      console.error('Store error:', err);
      setStoreMessage(err.message || 'Failed to store certificate');
    } finally {
      setStoreLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="employee-layout">
        <EmployeeSidebar />
        <div className="employee-content">
          <div className="loading">Loading certificate...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="employee-layout">
        <EmployeeSidebar />
        <div className="employee-content">
          <div className="error-container">
            <div className="error-message">{error}</div>
            <button onClick={() => navigate('/employee/my-requests')} className="btn-back">
              ← Back to My Requests
            </button>
          </div>
        </div>
      </div>
    );
  }

  const student = certificateData.student;

  return (
    <div className="employee-layout">
      <EmployeeSidebar />
      <div className="employee-content">
        <div className="certificate-actions no-print">
          <button onClick={() => navigate('/employee/my-requests')} className="btn-back">
            ← Back
          </button>
          <button onClick={handlePrint} className="btn-print">
            🖨️ Print Certificate
          </button>
          <button
            onClick={handleStoreCertificate}
            className="btn-store"
            disabled={storeLoading || !certificateData?.access?.temporaryHash}
          >
            {storeLoading ? 'Storing...' : 'Store Certificate'}
          </button>
          {storeMessage && <div className="store-message">{storeMessage}</div>}
        </div>

        <div className="certificate-container">
          <div className="certificate-wrapper">
            {/* SRIT Header - CORRECT */}
            <div className="certificate-header">
              <div className="college-logo">
                <div className="srit-logo">
                  <div className="logo-circle-orange">SRIT</div>
                  <div className="autonomous-tag">AUTONOMOUS</div>
                </div>
              </div>
              <div className="college-info">
                <h1 className="college-name-main">Srinivasa Ramanujan Institute of Technology</h1>
                <p className="autonomous-label">AUTONOMOUS</p>
                <p className="college-address">
                  Rotarypuram Village, BK Samudram Mandal, Ananthapuramu - 515701
                </p>
                <p className="college-accreditation">
                  Accredited by NBA Under Tier-I & NAAC with "A" Grade, Affiliated to JNTUA, Ananthapuramu
                </p>
                <p className="college-contact">
                  Phone: 91-951 561 1111 | Email: hr@srit.ac.in | Web: www.srit.ac.in
                </p>
              </div>
            </div>

            <div className="certificate-border">
              <div className="certificate-content">
                <h2 className="certificate-title">DEGREE CERTIFICATE</h2>
                
                <div className="certificate-body">
                  <p className="certificate-intro">This is to certify that</p>

                  <h3 className="student-name">
                    {student.firstName} {student.lastName}
                  </h3>

                  <div className="student-details-grid">
                    <div className="detail-item">
                      <span className="detail-label">Roll Number:</span>
                      <span className="detail-value">{student.rollNumber}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Date of Birth:</span>
                      <span className="detail-value">{formatDate(student.dob)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Branch:</span>
                      <span className="detail-value">{student.branch}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Year of Joining:</span>
                      <span className="detail-value">{student.yearOfJoining}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Year of Passing:</span>
                      <span className="detail-value">{student.yearOfPassing}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">CGPA:</span>
                      <span className="detail-value">
                        {student.cgpa === null || student.cgpa === undefined || student.cgpa === ""
                          ? "-"
                          : student.cgpa}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Education Gap:</span>
                      <span className="detail-value">
                        {student.educationGapYears === null || student.educationGapYears === undefined
                          ? "0 years"
                          : `${student.educationGapYears} years`}
                      </span>
                    </div>
                  </div>

                  <p className="certificate-text">
                    has successfully completed the Bachelor of Engineering / Bachelor of Technology
                    program in <strong>{student.branch}</strong> and has been awarded the degree by
                    JNTUA, Ananthapuramu.
                  </p>

                  <p className="certificate-text">
                    This certificate is issued on <strong>{formatDate(certificateData.access.requestedAt)}</strong>
                  </p>

                  {/* Certificate hash hidden for employer view (displayed as in admin portal) */}
                  <div className="certificate-hash-section">
                    <p className="hash-label">Certificate Hash:</p>
                    <p className="hash-value">Hidden</p>
                  </div>

                  <div className="certificate-status">
                    <span className={`status-badge ${student.status.toLowerCase()}`}>
                      {student.status}
                    </span>
                  </div>
                </div>

                <div className="signature-section">
                  <div className="signature-box">
                    <div className="signature-line"></div>
                    <p className="signature-title">HOD</p>
                    <p className="signature-dept">Department of {student.branch}</p>
                  </div>

                  <div className="seal-box">
                    <div className="college-seal">
                      <p>COLLEGE</p>
                      <p>SEAL</p>
                    </div>
                  </div>

                  <div className="signature-box">
                    <div className="signature-line"></div>
                    <p className="signature-title">PRINCIPAL</p>
                    <p className="signature-dept">SRIT, Ananthapuramu</p>
                  </div>
                </div>

                <div className="certificate-footer">
                  <p>Issued Date: {formatDate(certificateData.access.requestedAt)}</p>
                  <p>This is a digitally verified certificate</p>
                  <p className="temp-access-note">
                    Temporary Access Valid Until: {formatDate(certificateData.access.expiresAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
