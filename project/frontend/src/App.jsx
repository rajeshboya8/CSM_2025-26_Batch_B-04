import React from "react";
import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import EmployeeLogin from "./pages/EmployeeLogin";
import EmployeeRegister from "./pages/EmployeeRegister";
import EmailVerification from "./pages/EmailVerification";
import EmployeeDashboardNew from "./pages/EmployeeDashboardNew";
import VerifiedStudents from "./pages/VerifiedStudents";
import Reports from "./pages/Reports";
import RequestCertificate from "./pages/RequestCertificate";
import MyRequests from "./pages/MyRequests";
import InstituteLogin from "./pages/InstituteLogin";
import InstituteDashboardNew from "./pages/InstituteDashboardNew";
import StudentsHierarchical from "./pages/StudentsHierarchical";
import AddStudent from "./pages/AddStudent";
import StudentSearch from "./pages/StudentSearch";
import ViewCertificate from "./pages/ViewCertificate";
import EmployeeViewCertificate from "./pages/EmployeeViewCertificate";
import EmployeeSearchCertificate from "./pages/EmployeeSearchCertificate";
import AdminManageRequests from "./pages/AdminManageRequests";
import Analytics from "./pages/Analytics";
import AuditLog from "./pages/AuditLog";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      
      {/* Employee/Employer Routes */}
      <Route path="/employee/register" element={<EmployeeRegister />} />
      <Route path="/employee/login" element={<EmployeeLogin />} />
      <Route path="/employee/verify-email" element={<EmailVerification />} />
      <Route path="/employee/dashboard" element={<EmployeeDashboardNew />} />
      <Route path="/employee/request-certificate" element={<RequestCertificate />} />
      <Route path="/employee/my-requests" element={<MyRequests />} />
      <Route path="/employee/view-certificate/:temporaryHash" element={<EmployeeViewCertificate />} />
      <Route path="/employee/search-certificate" element={<EmployeeSearchCertificate />} />
      <Route path="/employee/verified" element={<VerifiedStudents />} />
      <Route path="/employee/reports" element={<Reports />} />
      
      {/* Institute/Admin Routes */}
      <Route path="/institute/login" element={<InstituteLogin />} />
      <Route path="/institute/dashboard" element={<InstituteDashboardNew />} />
      <Route path="/institute/students" element={<StudentsHierarchical />} />
      <Route path="/institute/add-student" element={<AddStudent />} />
      <Route path="/institute/search-students" element={<StudentSearch />} />
      <Route path="/institute/view-certificate/:studentId" element={<ViewCertificate />} />
      <Route path="/institute/manage-requests" element={<AdminManageRequests />} />
      <Route path="/institute/analytics" element={<Analytics />} />
      <Route path="/institute/audit-log" element={<AuditLog />} />
    </Routes>
  );
};

export default App;
