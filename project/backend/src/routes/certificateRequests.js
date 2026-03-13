const express = require("express");
const { ethers } = require("ethers");
const crypto = require("crypto");
const CertificateRequest = require("../models/CertificateRequest");
const Student = require("../models/Student");
const User = require("../models/User");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

// Middleware to check employee role
const requireEmployee = (req, res, next) => {
  if (req.user.role !== "employee") {
    return res.status(403).json({ error: "Access denied" });
  }
  next();
};

// Middleware to check institute role
const requireInstitute = (req, res, next) => {
  if (req.user.role !== "institute") {
    return res.status(403).json({ error: "Access denied" });
  }
  next();
};

// EMPLOYER: Submit certificate request
router.post("/request", authRequired, requireEmployee, async (req, res) => {
  try {
    const { rollNumber, studentDOB } = req.body;

    // Validate required fields
    if (!rollNumber || !studentDOB) {
      return res.status(400).json({ error: "Roll Number and Date of Birth are required" });
    }

    const normalizedRoll = String(rollNumber).trim().toUpperCase();

    // Find student by roll number and DOB (best effort; admin will approve/reject)
    const student = await Student.findOne({
      rollNumber: normalizedRoll,
      dob: new Date(studentDOB)
    });

    // Create certificate request
    const request = new CertificateRequest({
      employeeId: req.user.sub,
      studentId: student ? student._id : null,
      rollNumber: normalizedRoll,
      studentFirstName: student ? student.firstName : undefined,
      studentLastName: student ? student.lastName : undefined,
      studentDOB: new Date(studentDOB),
      status: "PENDING"
    });

    await request.save();

    res.status(201).json({
      message: "Certificate request submitted successfully",
      request: {
        id: request._id,
        status: request.status,
        createdAt: request.createdAt
      }
    });
  } catch (error) {
    console.error("Certificate request error:", error);
    res.status(500).json({ error: error.message });
  }
});

// EMPLOYER: Get my requests
router.get("/my-requests", authRequired, requireEmployee, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const employeeId = req.user.sub || req.user.id;
    console.log('📋 Fetching my requests. EmployeeId:', employeeId, 'User:', req.user);
    
    const query = { employeeId };
    
    if (status) {
      query.status = status.toUpperCase();
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const requests = await CertificateRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    console.log('📊 Found requests:', requests.length, 'Sample request ID:', requests[0]?._id);

    const total = await CertificateRequest.countDocuments(query);

    res.json({
      requests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error("Get requests error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ADMIN: Get all pending requests
router.get("/pending", authRequired, requireInstitute, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const requests = await CertificateRequest.find({ status: "PENDING" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("employeeId", "name email companyName")
      .populate("approvedBy", "name email")
      .populate("studentId", "firstName lastName rollNumber branch yearOfPassing");

    const total = await CertificateRequest.countDocuments({ status: "PENDING" });

    res.json({
      requests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error("Get pending requests error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ADMIN: Get all requests (with filters)
router.get("/all", authRequired, requireInstitute, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status && status !== 'ALL') {
      query.status = status.toUpperCase();
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const requests = await CertificateRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("employeeId", "name email companyName")
      .populate("approvedBy", "name email")
      .populate("studentId", "firstName lastName rollNumber branch yearOfPassing");

    const total = await CertificateRequest.countDocuments(query);

    res.json({
      requests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error("Get all requests error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ADMIN: Approve request and generate temporary hash
router.post("/:requestId/approve", authRequired, requireInstitute, async (req, res) => {
  try {
    const request = await CertificateRequest.findById(req.params.requestId);
    
    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({ error: "Request already processed" });
    }

    // Search for student based on provided details
    const student = await Student.findOne({
      rollNumber: String(request.rollNumber || "").trim().toUpperCase()
    });

    if (!student) {
      return res.status(404).json({ 
        error: "Student not found",
        message: `No student found with roll number: ${request.rollNumber}`
      });
    }

    // Verify DOB matches
    const requestDOB = new Date(request.studentDOB).setHours(0, 0, 0, 0);
    const studentDOB = new Date(student.dob).setHours(0, 0, 0, 0);
    
    if (requestDOB !== studentDOB) {
      return res.status(400).json({ 
        error: "Student details mismatch",
        message: "Date of birth does not match our records"
      });
    }

    // Generate temporary hash (24 hour validity)
    const tempHashInput = `${student.certificateHash}|${request._id}|${Date.now()}`;
    const temporaryHash = ethers.id(tempHashInput);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now

    // Update request (use schema field names: temporaryHash and temporaryHashExpiry)
    request.status = "APPROVED";
    request.studentId = student._id;
    request.studentFirstName = student.firstName;
    request.studentLastName = student.lastName;
    request.rollNumber = student.rollNumber;
    request.temporaryHash = temporaryHash;
    request.temporaryHashExpiry = expiresAt;
    request.approvedBy = req.user.sub;
    request.approvedAt = new Date();
    
    await request.save();

    res.json({
      message: "Request approved successfully",
      request: {
        id: request._id,
        status: request.status,
        temporaryHash: request.temporaryHash,
        temporaryHashExpiry: request.temporaryHashExpiry,
        student: {
          firstName: student.firstName,
          lastName: student.lastName,
          rollNumber: student.rollNumber,
          branch: student.branch
        }
      }
    });
  } catch (error) {
    console.error("Approve request error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ADMIN: Reject request
router.post("/:requestId/reject", authRequired, requireInstitute, async (req, res) => {
  try {
    const { reason } = req.body;
    
    const request = await CertificateRequest.findById(req.params.requestId);
    
    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({ error: "Request already processed" });
    }

    request.status = "REJECTED";
    request.rejectionReason = reason || "Student details not found";
    request.approvedBy = req.user.sub;
    request.approvedAt = new Date();
    
    await request.save();

    res.json({
      message: "Request rejected successfully",
      request: {
        id: request._id,
        status: request.status,
        rejectionReason: request.rejectionReason
      }
    });
  } catch (error) {
    console.error("Reject request error:", error);
    res.status(500).json({ error: error.message });
  }
});

// EMPLOYER: Access certificate using temporary hash
router.get("/access/:temporaryHash", authRequired, requireEmployee, async (req, res) => {
  try {
    const { temporaryHash } = req.params;

    const request = await CertificateRequest.findOne({ 
      temporaryHash,
      employeeId: req.user.sub,
      status: "APPROVED"
    });

    if (!request) {
      return res.status(404).json({ 
        error: "Invalid hash",
        message: "No approved request found with this hash"
      });
    }

    // Check if hash has expired (use schema field temporaryHashExpiry)
    if (new Date() > new Date(request.temporaryHashExpiry)) {
      return res.status(403).json({ 
        error: "Hash expired",
        message: "This access link has expired. Valid for 24 hours only."
      });
    }

    // Load student document - try by studentId first, then by name/DOB
    let student = null;
    
    if (request.studentId) {
      student = await Student.findById(request.studentId);
    }
    
    // Fallback: find by name and DOB
    if (!student) {
      student = await Student.findOne({
        rollNumber: String(request.rollNumber || "").trim().toUpperCase(),
        dob: request.studentDOB
      });
    }

    if (!student) {
      console.error(`🔴 Student not found for request ${request._id}. Name: ${request.studentFirstName} ${request.studentLastName}`);
      return res.status(404).json({ 
        error: 'Student record not found',
        message: 'The student record for this certificate request could not be found in the system.'
      });
    }

    // Get certificate files
    const CertificateFile = require("../models/CertificateFile");
    const certificates = await CertificateFile.find({ student: student._id })
      .select("certificateType fileName filePath mimeType createdAt");

    console.log(`✅ Loaded certificate for student: ${student.firstName} ${student.lastName}, Certificates: ${certificates.length}`);

    // Do NOT return the original certificate hash to employees
    // Do NOT include the permanent on-chain certificate hash in employee-facing responses
    const response = {
      student: {
        firstName: student.firstName,
        lastName: student.lastName,
        rollNumber: student.rollNumber,
        branch: student.branch,
        yearOfJoining: student.yearOfJoining,
        yearOfPassing: student.yearOfPassing,
        cgpa: student.cgpa ?? null,
        educationGapYears: student.educationGapYears ?? 0,
        dob: student.dob,
        status: student.status
      },
      certificates: certificates.map(cert => ({
        id: cert._id,
        type: cert.certificateType,
        fileName: cert.fileName,
        filePath: cert.filePath,
        mimeType: cert.mimeType,
        uploadedAt: cert.createdAt
      })),
      access: {
        temporaryHash: request.temporaryHash,
        expiresAt: request.temporaryHashExpiry,
        requestedAt: request.createdAt
      }
    };
    
    console.log(`🔄 Sending certificate access response:`, JSON.stringify(response, null, 2));
    res.json(response);
  } catch (error) {
    console.error("Access certificate error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
