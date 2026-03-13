import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import InstituteSidebar from '../components/InstituteSidebar';
import './ViewCertificate.css';

const API_BASE = 'http://localhost:4000/api';

export default function ViewCertificate() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const certificateRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudentDetails();
  }, [studentId]);

  const fetchStudentDetails = async () => {
    try {
      const token = localStorage.getItem('instituteToken');
      const response = await fetch(`${API_BASE}/students/${studentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch student details');
      }

      const data = await response.json();
      setStudent(data.student);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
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
      <div className="institute-layout">
        <InstituteSidebar />
        <div className="institute-content">
          <div className="loading">Loading certificate...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="institute-layout">
        <InstituteSidebar />
        <div className="institute-content">
          <div className="error-message">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="institute-layout">
      <InstituteSidebar />
      <div className="institute-content">
        <div className="certificate-actions no-print">
          <button onClick={() => navigate(-1)} className="btn-back">
            ← Back
          </button>
          <button onClick={handlePrint} className="btn-print">
            🖨️ Print Certificate
          </button>
        </div>

        <div className="certificate-container" ref={certificateRef}>
          <div className="certificate-wrapper">
            {/* Header with College Logo and Name */}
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
                {/* Title */}
                <h2 className="certificate-title">DEGREE CERTIFICATE</h2>
                
                <div className="certificate-body">
                  <p className="certificate-intro">
                    This is to certify that
                  </p>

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
                    This certificate is issued on <strong>{formatDate(student.issuedAt)}</strong>
                  </p>

                  {/* Status Badge */}
                  <div className="certificate-status">
                    <span className={`status-badge ${student.status.toLowerCase()}`}>
                      {student.status}
                    </span>
                  </div>
                </div>

                {/* Signatures */}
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
                    <p className="signature-dept">SRIT, Tiruchengode</p>
                  </div>
                </div>

                {/* Footer */}
                <div className="certificate-footer">
                  <p>Issued Date: {formatDate(student.issuedAt)}</p>
                  <p>This is a digitally verified certificate</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
