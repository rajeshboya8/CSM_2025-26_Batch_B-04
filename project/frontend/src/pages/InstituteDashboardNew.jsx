import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InstituteSidebar from "../components/InstituteSidebar";
import "./InstituteDashboardNew.css";

const API_BASE = "http://localhost:4000/api";

export default function InstituteDashboardNew() {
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
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="institute-layout">
      <InstituteSidebar />
      <div className="institute-content">
        <h1>Institute Dashboard</h1>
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
                  <span>{b.branch}</span>
                  <span>{b.count} students</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
