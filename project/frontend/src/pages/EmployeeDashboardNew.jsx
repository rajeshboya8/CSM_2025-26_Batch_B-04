import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import EmployeeSidebar from "../components/EmployeeSidebar";
import "./EmployeeDashboardNew.css";

const API_BASE = "http://localhost:4000/api";

export default function EmployeeDashboardNew() {
  const [stats, setStats] = useState({
    totalRequests: 0,
    approvedRequests: 0,
    paidRequests: 0,
    totalSpent: 0,
    pendingRequests: 0,
    rejectedRequests: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("employeeToken");
    if (!token) {
      navigate("/employee/login");
      return;
    }
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("employeeToken");
      
      const response = await fetch(`${API_BASE}/certificate-requests/my-requests?limit=1000`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch requests');
      }

      const data = await response.json();
      const requests = data.requests || [];

      // Calculate statistics
      const totalRequests = requests.length;
      const approvedRequests = requests.filter(r => r.status === 'APPROVED').length;
      const paidRequests = requests.filter(r => r.isPaid === true).length;
      const pendingRequests = requests.filter(r => r.status === 'PENDING').length;
      const rejectedRequests = requests.filter(r => r.status === 'REJECTED').length;
      
      // Calculate total spent (₹500 per paid request)
      const totalSpent = paidRequests * 500;

      setStats({
        totalRequests,
        approvedRequests,
        paidRequests,
        totalSpent,
        pendingRequests,
        rejectedRequests
      });
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }


  return (
    <div className="employee-layout">
      <EmployeeSidebar />
      <div className="employee-content">
        <div className="dashboard-header">
          <h1>📊 Certificate Requests Dashboard</h1>
          <p>Track your certificate requests and payment status</p>
        </div>

        {error && <div className="error-alert">{error}</div>}

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your dashboard...</p>
          </div>
        ) : (
          <>
            {/* Main Stats Grid */}
            <div className="stats-grid">
              {/* Total Requests */}
              <div className="stat-card total">
                <div className="stat-icon">📋</div>
                <div className="stat-content">
                  <div className="stat-label">Total Requests</div>
                  <div className="stat-value">{stats.totalRequests}</div>
                  <div className="stat-description">Certificates requested</div>
                </div>
              </div>

              {/* Pending Requests */}
              <div className="stat-card pending">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <div className="stat-label">Pending</div>
                  <div className="stat-value">{stats.pendingRequests}</div>
                  <div className="stat-description">Awaiting approval</div>
                </div>
              </div>

              {/* Approved Requests */}
              <div className="stat-card approved">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <div className="stat-label">Approved</div>
                  <div className="stat-value">{stats.approvedRequests}</div>
                  <div className="stat-description">Ready for payment</div>
                </div>
              </div>

              {/* Paid/Accessed */}
              <div className="stat-card paid">
                <div className="stat-icon">💳</div>
                <div className="stat-content">
                  <div className="stat-label">Paid & Accessed</div>
                  <div className="stat-value">{stats.paidRequests}</div>
                  <div className="stat-description">Certificates accessed</div>
                </div>
              </div>

              {/* Rejected */}
              <div className="stat-card rejected">
                <div className="stat-icon">❌</div>
                <div className="stat-content">
                  <div className="stat-label">Rejected</div>
                  <div className="stat-value">{stats.rejectedRequests}</div>
                  <div className="stat-description">Not approved</div>
                </div>
              </div>

              {/* Total Spent */}
              <div className="stat-card spent">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <div className="stat-label">Total Spent</div>
                  <div className="stat-value">₹{stats.totalSpent}</div>
                  <div className="stat-description">Amount paid for certificates</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              <h2>🚀 Quick Actions</h2>
              <div className="action-buttons">
                <button 
                  className="action-btn request-btn"
                  onClick={() => navigate("/employee/request-certificate")}
                >
                  <span className="btn-icon">➕</span>
                  <span className="btn-text">Request Certificate</span>
                </button>
                <button 
                  className="action-btn view-btn"
                  onClick={() => navigate("/employee/my-requests")}
                >
                  <span className="btn-icon">👁️</span>
                  <span className="btn-text">View My Requests</span>
                </button>
                <button 
                  className="action-btn search-btn"
                  onClick={() => navigate("/employee/search-certificate")}
                >
                  <span className="btn-icon">🔍</span>
                  <span className="btn-text">Search Certificate</span>
                </button>
              </div>
            </div>

            {/* Info Section */}
            <div className="info-section">
              <h2>ℹ️ How It Works</h2>
              <div className="info-grid">
                <div className="info-card">
                  <div className="info-step">1</div>
                  <h3>Request</h3>
                  <p>Submit your certificate request with student details and purpose</p>
                </div>
                <div className="info-card">
                  <div className="info-step">2</div>
                  <h3>Approval</h3>
                  <p>Admin reviews and approves your request within 24 hours</p>
                </div>
                <div className="info-card">
                  <div className="info-step">3</div>
                  <h3>Payment</h3>
                  <p>Pay ₹500 to access the certificate after approval</p>
                </div>
                <div className="info-card">
                  <div className="info-step">4</div>
                  <h3>Access</h3>
                  <p>Receive temporary hash code to search and view certificate</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
