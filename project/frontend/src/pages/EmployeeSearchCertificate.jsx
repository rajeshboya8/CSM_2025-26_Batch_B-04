import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeSidebar from '../components/EmployeeSidebar';
import './EmployeeSearchCertificate.css';

const API_BASE = 'http://localhost:4000/api';

export default function EmployeeSearchCertificate() {
  const navigate = useNavigate();
  const [temporaryHash, setTemporaryHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [student, setStudent] = useState(null);
  const [certificateInfo, setCertificateInfo] = useState(null);
  const [accessData, setAccessData] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!temporaryHash.trim()) {
      setError('Please enter a temporary hash code');
      return;
    }

    setLoading(true);
    setError('');
    setStudent(null);
    setCertificateInfo(null);
    setAccessData(null);

    try {
      const token = localStorage.getItem('employeeToken');
      // Remove 0x prefix if present
      const cleanHash = temporaryHash.trim().replace(/^0x/, '');
      
      const response = await fetch(
        `${API_BASE}/payments/search-by-hash/${cleanHash}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to search student details');
      }

      const data = await response.json();
      setStudent(data.student);
      setCertificateInfo(data.certificateRequest);

      // Also load full certificate + files for this hash so employer can view/download
      try {
        const accessRes = await fetch(
          `${API_BASE}/certificate-requests/access/${cleanHash}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (accessRes.ok) {
          const full = await accessRes.json();
          setAccessData(full);
          // Prefer richer student details (includes cgpa, educationGapYears)
          if (full.student) {
            setStudent(full.student);
          }
        }
      } catch (innerErr) {
        console.error('Access load error (non-fatal):', innerErr);
      }
    } catch (err) {
      setError(err.message);
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setTemporaryHash('');
    setStudent(null);
    setCertificateInfo(null);
    setAccessData(null);
    setError('');
  };

  const handleDownloadCertificate = async (fileId) => {
    if (!fileId) return;
    try {
      const token = localStorage.getItem('employeeToken');
      const res = await fetch(`${API_BASE}/certificates/file/${fileId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || 'Failed to download certificate');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      const certMeta = accessData?.certificates?.find(c => c.id === fileId);
      link.href = url;
      link.download = certMeta?.fileName || 'certificate.pdf';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      setError(err.message || 'Failed to download certificate');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="employee-layout">
      <EmployeeSidebar />
      <div className="employee-content">
        <div className="search-certificate-container">
          <div className="search-header">
            <h1>🔍 Search Student Details by Certificate Hash</h1>
            <p>Enter the temporary hash code from your approved certificate request</p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-group">
              <input
                type="text"
                value={temporaryHash}
                onChange={(e) => setTemporaryHash(e.target.value)}
                placeholder="Enter temporary hash code"
                className="search-input"
              />
              <button type="submit" disabled={loading} className="btn-search">
                {loading ? 'Searching...' : 'Search'}
              </button>
              {student && (
                <button 
                  type="button" 
                  onClick={handleClear}
                  className="btn-clear"
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          {/* Certificate Info */}
          {certificateInfo && (
            <div className="certificate-info-card">
              <h2>Certificate Request Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <label>Status:</label>
                  <span className={`status-badge status-${certificateInfo.status.toLowerCase()}`}>
                    {certificateInfo.status}
                  </span>
                </div>
                <div className="info-item">
                  <label>Student Name:</label>
                  <span>{certificateInfo.studentFirstName} {certificateInfo.studentLastName}</span>
                </div>
                <div className="info-item">
                  <label>Year of Passing:</label>
                  <span>{certificateInfo.yearOfPassOut}</span>
                </div>
                <div className="info-item">
                  <label>Company Name:</label>
                  <span>{certificateInfo.companyName}</span>
                </div>
                <div className="info-item">
                  <label>Purpose:</label>
                  <span>{certificateInfo.purpose}</span>
                </div>
                <div className="info-item">
                  <label>Payment Status:</label>
                  <span>{certificateInfo.isPaid ? '✅ Paid' : '❌ Pending'}</span>
                </div>
                {certificateInfo.isPaid && (
                  <div className="info-item">
                    <label>Paid On:</label>
                    <span>{formatDate(certificateInfo.paidAt)}</span>
                  </div>
                )}
                <div className="info-item">
                  <label>Hash Expiry:</label>
                  <span>{formatDate(certificateInfo.temporaryHashExpiry)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Student Details + Download */}
          {student && (
            <div className="student-details-card">
              <h2>📚 Student Details</h2>
              <div className="details-grid">
                <div className="detail-block">
                  <label>Full Name:</label>
                  <p>{student.firstName} {student.lastName}</p>
                </div>
                <div className="detail-block">
                  <label>Roll Number:</label>
                  <p>{student.rollNumber}</p>
                </div>
                <div className="detail-block">
                  <label>Date of Birth:</label>
                  <p>{formatDate(student.dob)}</p>
                </div>
                <div className="detail-block">
                  <label>Branch:</label>
                  <p>{student.branch}</p>
                </div>
                <div className="detail-block">
                  <label>Year of Joining:</label>
                  <p>{student.yearOfJoining}</p>
                </div>
                <div className="detail-block">
                  <label>Year of Passing:</label>
                  <p>{student.yearOfPassing}</p>
                </div>
                {student.certificateHash && (
                  <div className="detail-block full-width">
                    <label>Certificate Hash:</label>
                    <code className="hash-code">Hidden</code>
                  </div>
                )}
              </div>

              {student.certificateStatus && (
                <div className="certificate-status">
                  <label>Certificate Status:</label>
                  <span className={`status-badge status-${student.certificateStatus.toLowerCase()}`}>
                    {student.certificateStatus}
                  </span>
                </div>
              )}

              {/* Actions: view certificate page + download file if available */}
              <div className="certificate-actions-row">
                <button 
                  onClick={() => navigate(`/employee/view-certificate/${certificateInfo?.temporaryHash || temporaryHash.trim().replace(/^0x/, '')}`)}
                  className="btn-view-certificate"
                >
                  View Complete Certificate
                </button>

                {accessData?.certificates?.length > 0 && (
                  <button
                    type="button"
                    className="btn-download-certificate"
                    onClick={() => handleDownloadCertificate(accessData.certificates[0].id)}
                  >
                    ⬇️ Download Certificate
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !student && !error && (
            <div className="empty-state">
              <div className="empty-icon">🔐</div>
              <p>Enter your temporary hash code to search for student details</p>
              <p className="empty-hint">You can find the hash code in your "My Requests" page after making a payment</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
