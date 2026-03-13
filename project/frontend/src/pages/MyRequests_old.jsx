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

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED':
        return 'approved';
      case 'REJECTED':
        return 'rejected';
      default:
        return 'pending';
    }
  };

  if (loading) {
    return (
      <div className="employee-layout">
        <EmployeeSidebar />
        <div className="employee-content">
          <div className="loading">Loading requests...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="employee-layout">
        <EmployeeSidebar />
        <div className="employee-content">
          <div className="error-message">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-layout">
      <EmployeeSidebar />
      <div className="employee-content">
        <div className="my-requests-container">
          <div className="requests-header">
            <h1>My Certificate Requests</h1>
            <p>View and manage your certificate requests</p>
          </div>

          {/* Filter Tabs */}
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilter('ALL')}
            >
              📋 All Requests
            </button>
            <button
              className={`filter-tab ${filter === 'PENDING' ? 'active' : ''}`}
              onClick={() => setFilter('PENDING')}
            >
              ⏳ Pending
            </button>
            <button
              className={`filter-tab ${filter === 'APPROVED' ? 'active' : ''}`}
              onClick={() => setFilter('APPROVED')}
            >
              ✅ Approved
            </button>
            <button
              className={`filter-tab ${filter === 'REJECTED' ? 'active' : ''}`}
              onClick={() => setFilter('REJECTED')}
            >
              ❌ Rejected
            </button>
          </div>

          {/* Requests List */}
          {requests.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📄</div>
              <p>No requests found</p>
            </div>
          ) : (
            <div className="requests-grid">
              {requests.map((request) => (
                <div key={request._id} className="request-card">
                  <div className="card-header">
                    <div className="request-id">Request #{request._id.slice(-6)}</div>
                    <span className={`status-badge ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </div>

                  <div className="student-details">
                    <h3>{request.studentName}</h3>
                    <div className="detail-row">
                      <span className="detail-label">Roll Number:</span>
                      <span className="detail-value">{request.studentRollNumber}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Branch:</span>
                      <span className="detail-value">{request.studentBranch}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Year:</span>
                      <span className="detail-value">{request.yearOfPassOut}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Company:</span>
                      <span className="detail-value">{request.companyName}</span>
                    </div>
                  </div>

                  {request.status === 'APPROVED' && request.temporaryHash && (
                    <div className="hash-display-section">
                      <div className="hash-label">Temporary Access Hash:</div>
                      <div className="hash-display">
                        <code>{request.temporaryHash}</code>
                      </div>
                      <div className="hash-expiry">
                        Valid until: {formatDate(request.temporaryHashExpiry)}
                      </div>
                    </div>
                  )}

                  {request.status === 'REJECTED' && request.rejectionReason && (
                    <div className="rejection-reason">
                      <strong>Reason:</strong> {request.rejectionReason}
                    </div>
                  )}

                  <div className="card-footer">
                    <div className="request-date">
                      Requested: {formatDate(request.createdAt)}
                    </div>

                    {request.status === 'APPROVED' && (
                      <div className="action-section">
                        {!request.isPaid ? (
                          <button
                            className="btn-pay"
                            onClick={() => handleAccessCertificate(request)}
                          >
                            💳 Pay ₹500 to Access
                          </button>
                        ) : (
                          <button
                            className="btn-access"
                            onClick={() => handleAccessCertificate(request)}
                          >
                            🔓 Access Certificate
                          </button>
                        )}
                        {request.isPaid && (
                          <div className="payment-status">
                            ✅ Paid on {formatDate(request.paidAt)}
                          </div>
                        )}
                      </div>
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
