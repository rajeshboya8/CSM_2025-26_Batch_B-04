import { useState } from 'react';
import EmployeeSidebar from '../components/EmployeeSidebar';
import './RequestCertificate.css';

const API_BASE = 'http://localhost:4000/api';

export default function RequestCertificate() {
  const [form, setForm] = useState({
    rollNumber: '',
    studentDOB: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('employeeToken');
      
      if (!token) {
        throw new Error('Please login first');
      }

      const response = await fetch(`${API_BASE}/certificate-requests/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rollNumber: form.rollNumber,
          studentDOB: form.studentDOB
        })
      });

      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Server error: ${text || 'Invalid response'}`);
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit request');
      }

      setSuccess('Certificate request submitted successfully! The college admin will review it and approve/reject.');
      setForm({
        rollNumber: '',
        studentDOB: ''
      });
    } catch (err) {
      console.error('Request error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="employee-layout">
      <EmployeeSidebar />
      <div className="employee-content">
        <div className="request-certificate-container">
          <div className="page-header">
            <h1>📝 Request Certificate</h1>
            <p>Submit a request to access a student's certificate</p>
          </div>

          <div className="request-form-card">
            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h2>Student Details</h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Roll Number *</label>
                    <input
                      type="text"
                      name="rollNumber"
                      value={form.rollNumber}
                      onChange={handleInputChange}
                      placeholder="Enter roll number"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Date of Birth *</label>
                    <input
                      type="date"
                      name="studentDOB"
                      value={form.studentDOB}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="error-message">
                  ❌ {error}
                </div>
              )}

              {success && (
                <div className="success-message">
                  ✅ {success}
                </div>
              )}

              <button type="submit" disabled={loading} className="submit-btn">
                {loading ? 'Submitting...' : 'Send Request'}
              </button>
            </form>
          </div>

          <div className="info-card">
            <h3>ℹ️ How it works</h3>
            <ol>
              <li>Enter the student's roll number and date of birth</li>
              <li>Submit the request</li>
              <li>College admin will verify the details</li>
              <li>If approved, you'll receive a temporary access link (valid for 24 hours)</li>
              <li>Use the link to view the certificate</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
