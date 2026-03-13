import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InstituteSidebar from "../components/InstituteSidebar";
import "./Analytics.css";

const API_BASE = "http://localhost:4000/api";

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("instituteToken");
    if (!token) {
      navigate("/institute/login");
      return;
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/analytics/dashboard`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("instituteToken")}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="institute-layout">
        <InstituteSidebar />
        <div className="institute-content">
          <div className="loading">Loading analytics...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="institute-layout">
      <InstituteSidebar />
      <div className="institute-content">
        <h1>Analytics Dashboard</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Students</h3>
            <p className="stat-value">{stats?.totalStudents || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Certificates Issued</h3>
            <p className="stat-value">{stats?.totalCertificates || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Certificates Revoked</h3>
            <p className="stat-value">{stats?.revokedCertificates || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Total Revenue</h3>
            <p className="stat-value">₹{stats?.totalRevenue || 0}</p>
          </div>
        </div>

        {stats?.branchWiseCount && stats.branchWiseCount.length > 0 && (
          <div className="section">
            <h2>Branch-wise Distribution</h2>
            <div className="branch-list">
              {stats.branchWiseCount.map((b) => (
                <div key={b.branch} className="branch-item">
                  <span className="branch-name">{b.branch}</span>
                  <span className="branch-count">{b.count} students</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats?.yearWiseCount && stats.yearWiseCount.length > 0 && (
          <div className="section">
            <h2>Year-wise Distribution</h2>
            <div className="year-list">
              {stats.yearWiseCount.map((y) => (
                <div key={y.year} className="year-item">
                  <span className="year-name">{y.year}</span>
                  <span className="year-count">{y.count} students</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats?.mostVerifiedBranch && (
          <div className="section">
            <h2>Most Verified Branch</h2>
            <div className="highlight-box">
              <p><strong>{stats.mostVerifiedBranch.branch}</strong></p>
              <p>{stats.mostVerifiedBranch.count} verifications</p>
            </div>
          </div>
        )}

        {stats?.monthlyVerifications && stats.monthlyVerifications.length > 0 && (
          <div className="section">
            <h2>Monthly Verification Trend</h2>
            <div className="monthly-list">
              {stats.monthlyVerifications.map((m, idx) => (
                <div key={idx} className="month-item">
                  <span>{m.month}/{m.year}</span>
                  <span>{m.count} verifications</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
