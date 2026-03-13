import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InstituteSidebar from "../components/InstituteSidebar";
import "./StudentsHierarchical.css";

const API_BASE = "http://localhost:4000/api";

export default function StudentsHierarchical() {
  const [allStudents, setAllStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [years, setYears] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("instituteToken");
    if (!token) {
      navigate("/institute/login");
      return;
    }
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("instituteToken");
      
      // Fetch all students
      const studentsRes = await fetch(`${API_BASE}/students?limit=1000`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (studentsRes.ok) {
        const studentsData = await studentsRes.json();
        setAllStudents(studentsData.students || []);
        setFilteredStudents(studentsData.students || []);
        
        // Extract unique years and branches from students
        const yearsSet = new Set();
        const branchesSet = new Set();
        
        (studentsData.students || []).forEach(student => {
          if (student.yearOfPassing) yearsSet.add(student.yearOfPassing);
          if (student.branch) branchesSet.add(student.branch.toUpperCase());
        });
        
        setYears(Array.from(yearsSet).sort((a, b) => b - a));
        setBranches(Array.from(branchesSet).sort());
      } else {
        setError("Failed to fetch students");
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (year, branch) => {
    setSelectedYear(year);
    setSelectedBranch(branch);
    
    let filtered = allStudents;
    
    if (year) {
      filtered = filtered.filter(s => s.yearOfPassing === parseInt(year));
    }
    
    if (branch) {
      filtered = filtered.filter(s => s.branch.toUpperCase() === branch.toUpperCase());
    }
    
    setFilteredStudents(filtered);
  };

  const handleYearChange = (e) => {
    const year = e.target.value;
    handleFilter(year, selectedBranch);
  };

  const handleBranchChange = (e) => {
    const branch = e.target.value;
    handleFilter(selectedYear, branch);
  };

  const handleViewCertificate = (studentId) => {
    navigate(`/institute/view-certificate/${studentId}`);
  };

  const handleClearFilters = () => {
    setSelectedYear("");
    setSelectedBranch("");
    setFilteredStudents(allStudents);
  };

  if (loading) {
    return (
      <div className="institute-layout">
        <InstituteSidebar />
        <div className="institute-content">
          <div className="students-hierarchical-container">
            <h1 className="page-title">Total Students Details</h1>
            <div className="loading-state">Loading students...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="institute-layout">
        <InstituteSidebar />
        <div className="institute-content">
          <div className="students-hierarchical-container">
            <h1 className="page-title">Total Students Details</h1>
            <div style={{ color: "red", padding: "1rem" }}>Error: {error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="institute-layout">
      <InstituteSidebar />
      <div className="institute-content">
        <div className="students-hierarchical-container">
          <h1 className="page-title">Total Students Details</h1>
          
          {/* Filter Section */}
          <div className="filter-section">
            <div className="filter-controls">
              <div className="filter-group">
                <label htmlFor="yearFilter">Filter by Year:</label>
                <select 
                  id="yearFilter"
                  value={selectedYear} 
                  onChange={handleYearChange}
                  className="filter-select"
                >
                  <option value="">All Years</option>
                  {years.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
              
              <div className="filter-group">
                <label htmlFor="branchFilter">Filter by Branch:</label>
                <select 
                  id="branchFilter"
                  value={selectedBranch} 
                  onChange={handleBranchChange}
                  className="filter-select"
                >
                  <option value="">All Branches</option>
                  {branches.map(branch => (
                    <option key={branch} value={branch}>{branch}</option>
                  ))}
                </select>
              </div>
              
              <button 
                onClick={handleClearFilters}
                className="btn-clear-filters"
              >
                🗑️ Clear Filters
              </button>
            </div>
            
            <div className="results-info">
              Showing <strong>{filteredStudents.length}</strong> of <strong>{allStudents.length}</strong> students
              {selectedYear && ` | Year: ${selectedYear}`}
              {selectedBranch && ` | Branch: ${selectedBranch}`}
            </div>
          </div>

          {/* Students Table */}
          <div className="view-section">
            {filteredStudents.length > 0 ? (
              <div className="table-container">
                <table className="students-table">
                  <thead>
                    <tr>
                      <th>Roll Number</th>
                      <th>Name</th>
                      <th>Year of Passing</th>
                      <th>Branch</th>
                      <th>Certificate Hash</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student._id}>
                        <td className="font-bold">{student.rollNumber}</td>
                        <td>{student.firstName} {student.lastName}</td>
                        <td>{student.yearOfPassing}</td>
                        <td>{student.branch}</td>
                        <td className="hash-cell">{student.certificateHash?.substring(0, 20)}...</td>
                        <td>
                          <span className={`status-badge ${student.status?.toLowerCase()}`}>
                            {student.status}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="action-button"
                            onClick={() => handleViewCertificate(student._id)}
                          >
                            📜 View Certificate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <p>No students found matching your filters</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
