import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InstituteSidebar from "../components/InstituteSidebar";
import "./AuditLog.css";

const API_BASE = "http://localhost:4000/api";

export default function AuditLog() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("instituteToken");
    if (!token) {
      navigate("/institute/login");
      return;
    }
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const res = await fetch(`${API_BASE}/analytics/activity-timeline`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("instituteToken")}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        setActivities(data.activities || []);
      }
    } catch (error) {
      console.error("Failed to fetch activities:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="institute-layout">
        <InstituteSidebar />
        <div className="institute-content">
          <div className="loading">Loading audit log...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="institute-layout">
      <InstituteSidebar />
      <div className="institute-content">
        <h1>Certificate Access Audit Log</h1>
        <p className="subtitle">Track all employer certificate access activities</p>

        {activities.length === 0 ? (
          <div className="empty-state">
            <p>No access activities recorded yet.</p>
          </div>
        ) : (
          <div className="audit-table-container">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Employer</th>
                  <th>Company</th>
                  <th>Student</th>
                  <th>Roll Number</th>
                  <th>Branch</th>
                  <th>Action</th>
                  <th>Certificate Hash</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity) => (
                  <tr key={activity.id}>
                    <td>{new Date(activity.timestamp).toLocaleString()}</td>
                    <td>{activity.employee?.name || "N/A"}</td>
                    <td>{activity.employee?.company || "N/A"}</td>
                    <td>{activity.student?.name || "N/A"}</td>
                    <td>{activity.student?.rollNumber || "N/A"}</td>
                    <td>{activity.student?.branch || "N/A"}</td>
                    <td>
                      <span className={`action-badge ${activity.action}`}>
                        {activity.action === "viewed" ? "👁️ Viewed" : "📄 Downloaded"}
                      </span>
                    </td>
                    <td className="hash-cell">{activity.certificateHash}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
