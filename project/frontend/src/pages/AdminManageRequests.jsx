import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import InstituteSidebar from '../components/InstituteSidebar';
import './AdminManageRequests.css';

const API_BASE = 'http://localhost:4000/api';

export default function AdminManageRequests() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('PENDING');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('instituteToken');
      
      // Check if user is logged in
      if (!token) {
        setError('❌ Please login to view certificate requests. Redirect to login page.');
        setLoading(false);
        return;
      }
      
      const url = filter === 'PENDING'
      ? `${API_BASE}/admin/certificate-requests/pending`
      : filter === 'APPROVED'
      ? `${API_BASE}/admin/certificate-requests/approved`
      : filter === 'REJECTED'
      ? `${API_BASE}/admin/certificate-requests/rejected`
      : `${API_BASE}/admin/certificate-requests/all`;

      console.log('Fetching from:', url);
      console.log('Token exists:', !!token);

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Response status:', response.status);

      if (response.status === 401) {
        setError('❌ Session expired. Please login again.');
        localStorage.removeItem('instituteToken');
        localStorage.removeItem('instituteRole');
        setLoading(false);
        return;
      }

      if (response.status === 403) {
        setError('❌ Access denied. Admin/Institute role required.');
        setLoading(false);
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMsg = errorData.error || errorData.message || `HTTP ${response.status}: Failed to fetch requests`;
        console.error('API Error:', errorMsg);
        throw new Error(errorMsg);
      }

      const data = await response.json();
      console.log('Requests received:', data);
      setRequests(data.requests || []);
    } catch (err) {
      console.error('Error fetching requests:', err);
      console.error('Error name:', err.name);
      console.error('Error message:', err.message);
      
      // Better error messages for different scenarios
      if (err.message === 'Failed to fetch' || err.message.includes('fetch')) {
        setError('❌ Network error: Cannot reach the server. Is the backend running on http://localhost:4000?');
      } else if (err.message.includes('Unexpected token')) {
        setError('❌ Server returned invalid response. Backend may be experiencing issues.');
      } else if (err.message.includes('Invalid token') || err.message.includes('Unauthorized')) {
        setError('❌ Invalid token. Please log in again.');
      } else {
        setError(`❌ ${err.message || 'Failed to fetch certificate requests'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    if (!window.confirm('Are you sure you want to approve this request?')) {
      return;
    }

    setProcessingId(requestId);
    setError('');

    try {
      const token = localStorage.getItem('instituteToken');
      const response = await fetch(`${API_BASE}/admin/certificate-requests/${requestId}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to approve request');
      }

      alert('Request approved successfully! Temporary hash generated.');
      fetchRequests(); // Refresh list
    } catch (err) {
      alert(`Error: ${err.message}`);
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (requestId) => {
    const reason = prompt('Enter rejection reason (optional):');
    if (reason === null) return; // User cancelled

    setProcessingId(requestId);
    setError('');

    try {
      const token = localStorage.getItem('instituteToken');
      const response = await fetch(`${API_BASE}/admin/certificate-requests/${requestId}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason: reason || 'Student details not found' })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reject request');
      }

      alert('Request rejected successfully.');
      fetchRequests(); // Refresh list
    } catch (err) {
      alert(`Error: ${err.message}`);
      setError(err.message);
    } finally {
      setProcessingId(null);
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

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'PENDING': return 'status-pending';
      case 'APPROVED': return 'status-approved';
      case 'REJECTED': return 'status-rejected';
      default: return '';
    }
  };

  return (
    <div className="institute-layout">
      <InstituteSidebar />
      <div className="institute-content">
        <div className="manage-requests-container">
          <div className="page-header">
            <h1>📬 Manage Certificate Requests</h1>
            <p>Review and process employer certificate requests</p>
          </div>

          <div className="filter-bar">
            <button 
              className={filter === 'PENDING' ? 'active' : ''} 
              onClick={() => setFilter('PENDING')}
            >
              ⏳ Pending ({requests.filter(r => r.status === 'PENDING').length})
            </button>
            <button 
              className={filter === 'APPROVED' ? 'active' : ''} 
              onClick={() => setFilter('APPROVED')}
            >
              ✅ Approved
            </button>
            <button 
              className={filter === 'REJECTED' ? 'active' : ''} 
              onClick={() => setFilter('REJECTED')}
            >
              ❌ Rejected
            </button>
            <button 
              className={filter === 'ALL' ? 'active' : ''} 
              onClick={() => setFilter('ALL')}
            >
              📋 All
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error}
              {error.includes('login') && (
                <button 
                  onClick={() => navigate('/institute/login')}
                  style={{
                    marginLeft: '10px',
                    padding: '8px 16px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Go to Login
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="loading">Loading requests...</div>
          ) : requests.length === 0 ? (
            <div className="no-requests">
              <p>No {filter.toLowerCase()} requests found</p>
            </div>
          ) : (
            <div className="requests-list">
              {requests.map((request) => (
                <div key={request._id} className="request-card">
                  <div className="card-header">
                    <div className="header-left">
                      <span className={`status-badge ${getStatusBadgeClass(request.status)}`}>
                        {request.status}
                      </span>
                      <span className="request-id">Request #{request._id.slice(-8)}</span>
                    </div>
                    <span className="request-date">{formatDate(request.createdAt)}</span>
                  </div>

                  <div className="card-body">
                    <div className="request-grid">
                      <div className="info-section">
                        <h3>👤 Employer Details</h3>
                        <div className="detail-row">
                          <span className="label">Name:</span>
                          <span className="value">{request.employeeName}</span>
                        </div>
                        <div className="detail-row">
                          <span className="label">Email:</span>
                          <span className="value">{request.employeeEmail}</span>
                        </div>
                        <div className="detail-row">
                          <span className="label">Company:</span>
                          <span className="value">{request.companyName}</span>
                        </div>
                      </div>

                      <div className="info-section">
                        <h3>🎓 Student Details Requested</h3>
                        <div className="detail-row">
                          <span className="label">Roll Number:</span>
                          <span className="value">{request.rollNumber || request.student?.rollNumber || 'N/A'}</span>
                        </div>
                        <div className="detail-row">
                          <span className="label">Date of Birth:</span>
                          <span className="value">{new Date(request.studentDOB).toLocaleDateString('en-IN')}</span>
                        </div>
                      </div>
                    </div>

                    {request.status === 'PENDING' && (
                      <div className="action-buttons">
                        <button 
                          onClick={() => handleApprove(request._id)}
                          disabled={processingId === request._id}
                          className="btn-approve"
                        >
                          {processingId === request._id ? 'Processing...' : '✅ Approve'}
                        </button>
                        <button 
                          onClick={() => handleReject(request._id)}
                          disabled={processingId === request._id}
                          className="btn-reject"
                        >
                          {processingId === request._id ? 'Processing...' : '❌ Reject'}
                        </button>
                      </div>
                    )}

                    {request.status === 'APPROVED' && (
                      <div className="approval-info">
                        <div className="info-row">
                          <strong>✅ Approved</strong>
                          <span>{formatDate(request.approvedAt)}</span>
                        </div>
                        {request.studentId && (
                          <div className="student-matched">
                            <p><strong>Matched Student:</strong> Roll Number: {request.studentId.rollNumber}</p>
                            <p><strong>Temporary Hash:</strong> <code>{request.temporaryHash}</code></p>
                            <p><strong>Expires At:</strong> {formatDate(request.temporaryHashExpiry)}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {request.status === 'REJECTED' && (
                      <div className="rejection-info">
                        <div className="info-row">
                          <strong>❌ Rejected</strong>
                          <span>{formatDate(request.approvedAt)}</span>
                        </div>
                        <p className="reason"><strong>Reason:</strong> {request.rejectionReason}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
