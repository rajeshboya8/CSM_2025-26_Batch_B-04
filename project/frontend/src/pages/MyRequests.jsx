import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeSidebar from '../components/EmployeeSidebar';
import MockPaymentModal from '../components/MockPaymentModal';
import './MyRequests.css';

const API_BASE = 'http://localhost:4000/api';

export default function MyRequests() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('employeeToken');
      const url = filter === 'ALL' 
        ? `${API_BASE}/certificate-requests/my-requests`
        : `${API_BASE}/certificate-requests/my-requests?status=${filter}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch requests');
      }

      const data = await response.json();
      setRequests(data.requests);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAccessCertificate = async (request) => {
    // Check if payment is required and completed
    if (request.status === 'APPROVED' && !request.isPaid) {
      // Show payment modal
      setSelectedRequest(request);
      setShowPaymentModal(true);
    } else if (request.isPaid && request.temporaryHash) {
      // Navigate to certificate
      navigate(`/employee/view-certificate/${request.temporaryHash}`);
    } else {
      alert('Certificate access not available yet');
    }
  };

  const handlePaymentSuccess = () => {
    // Refresh requests after payment
    fetchRequests();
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

  const isHashExpired = (expiryDate) => {
    return new Date() > new Date(expiryDate);
  };

  const getTimeRemaining = (expiryDate) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const hoursRemaining = Math.ceil((expiry - now) / (1000 * 60 * 60));
    return hoursRemaining > 0 ? `${hoursRemaining} hours remaining` : 'Expired';
  };

  if (loading) {
    return (
      <div className="employee-layout">
        <EmployeeSidebar />
        <div className="employee-content">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading your requests...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="employee-layout">
        <EmployeeSidebar />
        <div className="employee-content">
          <div className="error-banner">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-layout">
      <EmployeeSidebar />
      <div className="employee-content">
        <div className="manage-requests-container">
          {/* Page Header */}
          <div className="page-header">
            <h1>📋 My Certificate Requests</h1>
            <p>View and manage your certificate requests</p>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <button
              className={`filter-btn ${filter === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilter('ALL')}
            >
              All Requests
            </button>
            <button
              className={`filter-btn ${filter === 'PENDING' ? 'active' : ''}`}
              onClick={() => setFilter('PENDING')}
            >
              ⏳ Pending
            </button>
            <button
              className={`filter-btn ${filter === 'APPROVED' ? 'active' : ''}`}
              onClick={() => setFilter('APPROVED')}
            >
              ✅ Approved
            </button>
            <button
              className={`filter-btn ${filter === 'REJECTED' ? 'active' : ''}`}
              onClick={() => setFilter('REJECTED')}
            >
              ❌ Rejected
            </button>
          </div>

          {/* Requests List */}
          {requests.length === 0 ? (
            <div className="no-requests">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
              <p>No requests found</p>
            </div>
          ) : (
            <div className="requests-list">
              {requests.map((request) => (
                <div key={request._id} className="request-card">
                  {/* Card Header */}
                  <div className="card-header">
                    <div className="header-left">
                      <div className="request-id">Request #{request._id.slice(-8)}</div>
                      <span className={`status-badge status-${request.status.toLowerCase()}`}>
                        {request.status}
                      </span>
                    </div>
                    <div className="request-date">
                      {formatDate(request.createdAt)}
                    </div>
                  </div>

                  {/* Request Grid */}
                  <div className="request-grid">
                    {/* Student Information */}
                    <div className="info-section">
                      <h3>Student Information</h3>
                      <div className="detail-row">
                        <span className="label">Roll Number:</span>
                        <span className="value">{request.rollNumber || 'N/A'}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Date of Birth:</span>
                        <span className="value">{formatDate(request.studentDOB)}</span>
                      </div>
                    </div>

                    {/* Request Information */}
                    <div className="info-section">
                      <h3>Request Information</h3>
                      <div className="detail-row">
                        <span className="label">Amount:</span>
                        <span className="value">₹{request.amount}</span>
                      </div>
                    </div>
                  </div>

                  {/* Temporary Hash Display (Only for Approved & Not Expired) */}
                  {request.status === 'APPROVED' && request.temporaryHash && !isHashExpired(request.temporaryHashExpiry) && (
                    <div className="hash-section">
                      <div className="hash-title">🔐 Temporary Access Hash (24-Hour Validity)</div>
                      <div className="hash-box">
                        <code className="hash-code">{request.temporaryHash}</code>
                      </div>
                      <div className="hash-info">
                        <div className="info-item">
                          <strong>Valid Until:</strong> {formatDate(request.temporaryHashExpiry)}
                        </div>
                        <div className="info-item time-remaining">
                          <strong>Time Remaining:</strong> {getTimeRemaining(request.temporaryHashExpiry)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Hash Expired Message */}
                  {request.status === 'APPROVED' && request.temporaryHash && isHashExpired(request.temporaryHashExpiry) && (
                    <div className="hash-expired-notice">
                      ⚠️ Access hash has expired. Please contact admin for a new certificate request.
                    </div>
                  )}

                  {/* Rejection Reason */}
                  {request.status === 'REJECTED' && request.rejectionReason && (
                    <div className="rejection-section">
                      <div className="rejection-title">Rejection Reason:</div>
                      <div className="rejection-content">{request.rejectionReason}</div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="action-buttons">
                    {request.status === 'APPROVED' && !request.isPaid && (
                      <>
                        <button
                          className="btn-primary"
                          onClick={() => handleAccessCertificate(request)}
                        >
                          💳 Pay ₹500 to Access
                        </button>
                        <div className="action-note">
                          Complete payment within 24 hours to access the certificate
                        </div>
                      </>
                    )}

                    {request.status === 'APPROVED' && request.isPaid && (
                      <>
                        <button
                          className="btn-success"
                          onClick={() => handleAccessCertificate(request)}
                        >
                          🔓 Access Certificate
                        </button>
                        <div className="payment-info">
                          ✅ Paid on {formatDate(request.paidAt)}
                        </div>
                      </>
                    )}

                    {request.status === 'PENDING' && (
                      <div className="pending-note">
                        ⏳ Awaiting admin approval. Please check back soon.
                      </div>
                    )}

                    {request.status === 'REJECTED' && (
                      <button
                        className="btn-secondary"
                        onClick={() => navigate('/employee/request-certificate')}
                      >
                        ➕ Submit New Request
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mock Payment Modal */}
      {showPaymentModal && selectedRequest && (
        <MockPaymentModal
          request={selectedRequest}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedRequest(null);
          }}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}
