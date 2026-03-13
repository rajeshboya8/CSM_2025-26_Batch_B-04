import { useState } from "react";
import { useNavigate } from "react-router-dom";
import InstituteSidebar from "../components/InstituteSidebar";
import "./AddStudent.css";

const API_BASE = "http://localhost:4000/api";

export default function AddStudent() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    rollNumber: "",
    branch: "",
    yearOfJoining: "",
    yearOfPassing: "",
    cgpa: "",
    educationGapYears: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // Validate year fields are numbers
      const yearOfJoining = parseInt(form.yearOfJoining);
      const yearOfPassing = parseInt(form.yearOfPassing);
      
      if (isNaN(yearOfJoining) || isNaN(yearOfPassing)) {
        throw new Error("Year of Joining and Year of Passing must be valid numbers");
      }

      // Optional numeric fields
      const cgpa =
        form.cgpa && form.cgpa.trim() !== "" ? parseFloat(form.cgpa) : null;
      const educationGapYears =
        form.educationGapYears && form.educationGapYears.trim() !== ""
          ? parseInt(form.educationGapYears)
          : 0;

      // Create student with proper data types
      const studentRes = await fetch(`${API_BASE}/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("instituteToken")}`
        },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          dob: form.dob,
          rollNumber: form.rollNumber.trim(),
          branch: form.branch.trim(),
          yearOfJoining: yearOfJoining,
          yearOfPassing: yearOfPassing,
          cgpa,
          educationGapYears
        })
      });

      if (!studentRes.ok) {
        const errorData = await studentRes.json();
        const errorMsg = errorData.error || errorData.message || "Failed to create student";
        const errorDetails = errorData.details ? `\n\n${errorData.details}` : "";
        throw new Error(errorMsg + errorDetails);
      }

      const studentData = await studentRes.json();

      setSuccess(`✓ Student added successfully! Roll Number: ${studentData.student.rollNumber}`);
      setForm({
        firstName: "",
        lastName: "",
        dob: "",
        rollNumber: "",
        branch: "",
        yearOfJoining: "",
        yearOfPassing: "",
        cgpa: "",
        educationGapYears: ""
      });
    } catch (err) {
      setError(err.message);
      console.error("Form submission error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="institute-layout">
      <InstituteSidebar />
      <div className="institute-content">
        <h1>Add New Student</h1>
        
        <form onSubmit={handleSubmit} className="add-student-form">
          <div className="form-section">
            <h2>Student Details</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleInputChange}
                  placeholder="Enter first name"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleInputChange}
                  placeholder="Enter last name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="dob"
                  value={form.dob}
                  onChange={handleInputChange}
                  required
                />
              </div>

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
                <label>Branch/Course *</label>
                <input
                  type="text"
                  name="branch"
                  value={form.branch}
                  onChange={handleInputChange}
                  placeholder="e.g., Computer Science"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Year of Joining *</label>
                <input
                  type="number"
                  name="yearOfJoining"
                  value={form.yearOfJoining}
                  onChange={handleInputChange}
                  placeholder="e.g., 2020"
                  min="2000"
                  max="2030"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Year of Pass Out *</label>
                <input
                  type="number"
                  name="yearOfPassing"
                  value={form.yearOfPassing}
                  onChange={handleInputChange}
                  placeholder="e.g., 2024"
                  min="2000"
                  max="2030"
                  required
                />
              </div>

              <div className="form-group">
                <label>CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  name="cgpa"
                  value={form.cgpa}
                  onChange={handleInputChange}
                  placeholder="e.g., 8.75"
                />
              </div>

              <div className="form-group">
                <label>Education Gap (years)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  name="educationGapYears"
                  value={form.educationGapYears}
                  onChange={handleInputChange}
                  placeholder="e.g., 1"
                />
              </div>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? "Creating..." : "Add Student"}
          </button>
        </form>
      </div>
    </div>
  );
}
