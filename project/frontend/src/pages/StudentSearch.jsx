import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InstituteSidebar from '../components/InstituteSidebar';
import './StudentSearch.css';

const API_BASE = 'http://localhost:4000/api';

export default function StudentSearch() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    name: '',
    certificateHash: '',
    rollNumber: ''
  });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');

    // Validate that at least one search parameter is provided
    const hasName = searchParams.name.trim();
    const hasCertHash = searchParams.certificateHash.trim();
    const hasRollNumber = searchParams.rollNumber.trim();

    if (!hasName && !hasCertHash && !hasRollNumber) {
      setError('Please enter at least one search criterion (name, certificate hash, or roll number)');
      setStudents([]);
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('instituteToken');
      const queryParams = new URLSearchParams();

      // Name searches both firstName and lastName
      if (hasName) {
        queryParams.append('name', hasName);
      }
      if (hasCertHash) {
        queryParams.append('certificateHash', hasCertHash);
      }
      if (hasRollNumber) {
        queryParams.append('rollNumber', hasRollNumber);
      }

      const response = await fetch(`${API_BASE}/students/search?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to search students');

      const data = await response.json();
      setStudents(data.students);

      if (data.students.length === 0) {
        setError('No students found matching your criteria');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSearchParams({
      name: '',
      certificateHash: '',
      rollNumber: ''
    });
    setStudents([]);
    setError('');
  };

  const handleViewDetails = (student) => {
    setSelectedStudent(student);
    setShowModal(true);
  };

  const handleViewCertificate = (studentId) => {
    navigate(`/institute/view-certificate/${studentId}`);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  return (
    <div className="institute-layout">
      <InstituteSidebar />
      <div className="institute-content">
        <div className="search-container">
          <div className="search-header">
            <div className="header-icon">🔍</div>
            <div>
              <h1>Search Students</h1>
              <p>Find students by name, certificate hash, or roll number</p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="search-form">
            <div className="search-fields">
              <div className="search-field">
                <label>Student Name</label>
                <input
                  type="text"
                  placeholder="Enter first or last name"
                  value={searchParams.name}
                  onChange={(e) => setSearchParams({...searchParams, name: e.target.value})}
                />
              </div>

              <div className="search-field">
                <label>Certificate Hash</label>
                <input
                  type="text"
                  placeholder="Enter certificate hash"
                  value={searchParams.certificateHash}
                  onChange={(e) => setSearchParams({...searchParams, certificateHash: e.target.value})}
                />
              </div>

              <div className="search-field">
                <label>Roll Number</label>
                <input
                  type="text"
                  placeholder="Enter roll number"
                  value={searchParams.rollNumber}
                  onChange={(e) => setSearchParams({...searchParams, rollNumber: e.target.value})}
                />
              </div>
            </div>

            <div className="search-actions">
              <button type="submit" className="btn-search" disabled={loading}>
                {loading ? '🔄 Searching...' : '🔍 Search'}
              </button>
              <button type="button" className="btn-clear" onClick={handleClear}>
                🗑️ Clear
              </button>
            </div>
          </form>

          {error && (
            <div className="search-error">{error}</div>
          )}

          {students.length > 0 && (
            <div className="results-section">
              <div className="results-header">
                <h2>Search Results</h2>
                <span className="results-count">{students.length} student{students.length !== 1 ? 's' : ''} found</span>
              </div>

              <div className="results-grid">
                {students.map((student) => (
                  <div key={student._id} className="student-card">
                    <div className="student-card-header">
                      <div className="student-name">
                        {student.firstName} {student.lastName}
                      </div>
                      <span className={`status-badge ${student.status.toLowerCase()}`}>
                        {student.status}
                      </span>
                    </div>

                    <div className="student-info">
                      <div className="info-row">
                        <span className="info-label">Roll Number:</span>
                        <span className="info-value">{student.rollNumber}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Branch:</span>
                        <span className="info-value">{student.branch}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Year of Passing:</span>
                        <span className="info-value">{student.yearOfPassing}</span>
                      </div>
                    </div>

                    <div className="student-actions">
                      <button 
                        className="btn-details"
                        onClick={() => handleViewDetails(student)}
                      >
                        📋 Details
                      </button>
                      <button 
                        className="btn-certificate"
                        onClick={() => handleViewCertificate(student._id)}
                      >
                        📜 View Certificate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal */}
          {showModal && selectedStudent && (
            <div className="modal-overlay" onClick={() => setShowModal(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Student Details</h3>
                  <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                </div>

                <div className="modal-body">
                  <div className="detail-group">
                    <div className="detail-item">
                      <span className="detail-label">Full Name:</span>
                      <span className="detail-value">{selectedStudent.firstName} {selectedStudent.lastName}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Roll Number:</span>
                      <span className="detail-value">{selectedStudent.rollNumber}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Date of Birth:</span>
                      <span className="detail-value">{formatDate(selectedStudent.dob)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Branch:</span>
                      <span className="detail-value">{selectedStudent.branch}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Year of Joining:</span>
                      <span className="detail-value">{selectedStudent.yearOfJoining}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Year of Passing:</span>
                      <span className="detail-value">{selectedStudent.yearOfPassing}</span>
                    </div>
                    <div className="detail-item full-width">
                      <span className="detail-label">Certificate Hash:</span>
                      <span className="detail-value hash-value">{selectedStudent.certificateHash}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Status:</span>
                      <span className={`status-badge ${selectedStudent.status.toLowerCase()}`}>
                        {selectedStudent.status}
                      </span>
                    </div>
                  </div>

                  <button 
                    className="btn-view-full-certificate"
                    onClick={() => handleViewCertificate(selectedStudent._id)}
                  >
                    📜 View Full Certificate
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
