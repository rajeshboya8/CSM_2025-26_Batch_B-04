const express = require("express");
const { ethers } = require("ethers");
const Student = require("../models/Student");
const CertificateFile = require("../models/CertificateFile");
const { authRequired } = require("../middleware/auth");
const { issueCertificateOnChain } = require("../blockchain/registry");

const router = express.Router();

// Middleware to check institute role
const requireInstitute = (req, res, next) => {
  if (req.user.role !== "institute") {
    return res.status(403).json({ error: "Access denied" });
  }
  next();
};

const requireAdmin = async (req, res, next) => {
  if (req.user.role !== "institute" || req.user.instituteRole !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

// Student Search API (MUST BE BEFORE /:studentId route)
router.get("/search", authRequired, requireInstitute, async (req, res) => {
  try {
    const { 
      name,
      firstName, 
      lastName, 
      certificateHash, 
      dob,
      yearOfPassing,
      rollNumber,
      branch,
      page = 1, 
      limit = 20 
    } = req.query;

    // Build search query
    const query = {};

    // Handle name parameter (searches both firstName and lastName)
    if (name) {
      query.$or = [
        { firstName: { $regex: name, $options: "i" } },
        { lastName: { $regex: name, $options: "i" } }
      ];
    }

    if (firstName) {
      query.firstName = { $regex: firstName, $options: "i" };
    }

    if (lastName) {
      query.lastName = { $regex: lastName, $options: "i" };
    }

    if (certificateHash) {
      query.certificateHash = certificateHash;
    }

    if (dob) {
      const searchDate = new Date(dob);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);
      
      query.dob = {
        $gte: searchDate,
        $lt: nextDay
      };
    }

    if (yearOfPassing) {
      query.yearOfPassing = parseInt(yearOfPassing);
    }

    if (rollNumber) {
      query.rollNumber = { $regex: rollNumber, $options: "i" };
    }

    if (branch) {
      query.branch = { $regex: branch, $options: "i" };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const students = await Student.find(query)
      .select("firstName lastName rollNumber branch yearOfJoining yearOfPassing dob certificateHash status issuedAt revokedAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("issuedBy", "name email");

    const total = await Student.countDocuments(query);

    // Get certificate files for each student
    const studentsWithCertificates = await Promise.all(
      students.map(async (student) => {
        const certificates = await CertificateFile.find({ student: student._id })
          .select("certificateType fileName filePath mimeType createdAt")
          .sort({ certificateType: 1 });

        return {
          ...student.toObject(),
          certificates: certificates.map(cert => ({
            id: cert._id,
            type: cert.certificateType,
            fileName: cert.fileName,
            filePath: cert.filePath,
            mimeType: cert.mimeType,
            uploadedAt: cert.createdAt
          }))
        };
      })
    );

    res.json({
      students: studentsWithCertificates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
        hasMore: skip + students.length < total
      },
      searchCriteria: {
        firstName,
        lastName,
        certificateHash,
        dob,
        yearOfPassing,
        rollNumber,
        branch
      }
    });
  } catch (error) {
    console.error("Student search error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get years (for hierarchical view)
router.get("/years", authRequired, requireInstitute, async (req, res) => {
  try {
    const years = await Student.distinct("yearOfPassing");
    res.json({ years: years.sort((a, b) => b - a) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get branches for a year
router.get("/years/:year/branches", authRequired, requireInstitute, async (req, res) => {
  try {
    const { year } = req.params;
    const branches = await Student.distinct("branch", { yearOfPassing: parseInt(year) });
    res.json({ branches });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get students for a year and branch
router.get("/years/:year/branches/:branch/students", authRequired, requireInstitute, async (req, res) => {
  try {
    const { year, branch } = req.params;
    const { search, page = 1, limit = 50 } = req.query;

    const query = {
  yearOfPassing: parseInt(year),
  branch: { $regex: new RegExp(`^${branch}$`, 'i') }  // ← CASE-INSENSITIVE
};

    if (search) {
      query.$or = [
        { rollNumber: { $regex: search, $options: "i" } },
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const students = await Student.find(query)
      .select("firstName lastName rollNumber certificateHash status issuedAt revokedAt")
      .sort({ rollNumber: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Student.countDocuments(query);

    res.json({
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all students with pagination
router.get("/", authRequired, requireInstitute, async (req, res) => {
  try {
    const { page = 1, limit = 1000 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const students = await Student.find()
      .select("firstName lastName rollNumber branch yearOfJoining yearOfPassing dob certificateHash status issuedAt revokedAt")
      .sort({ yearOfPassing: -1, branch: 1, rollNumber: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Student.countDocuments();

    res.json({
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get student details with certificates
router.get("/:studentId", authRequired, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const certificates = await CertificateFile.find({ student: student._id })
      .sort({ certificateType: 1 });

    res.json({
      student,
      certificates: certificates.map(cert => ({
        id: cert._id,
        type: cert.certificateType,
        fileName: cert.fileName,
        filePath: cert.filePath,
        mimeType: cert.mimeType,
        uploadedAt: cert.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new student
router.post("/", authRequired, requireInstitute, async (req, res) => {
  try {
    const { firstName, lastName, dob, rollNumber, branch, yearOfJoining, yearOfPassing, cgpa, educationGapYears } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !dob || !rollNumber || !branch || !yearOfJoining || !yearOfPassing) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if student already exists
    const existing = await Student.findOne({ rollNumber });
    if (existing) {
      return res.status(400).json({ error: "Student with this roll number already exists" });
    }

    // Generate unique hash code for student
    const hashInput = `${firstName}|${lastName}|${dob}|${rollNumber}|${branch}|${yearOfJoining}|${yearOfPassing}|${cgpa || ""}|${educationGapYears || ""}`;
    const certificateHash = ethers.id(hashInput);

    // Prepare student data as JSON string for blockchain storage
    const studentDataJSON = JSON.stringify({
      firstName,
      lastName,
      dob,
      rollNumber,
      branch,
      yearOfJoining,
      yearOfPassing,
      cgpa: cgpa ?? null,
      educationGapYears: educationGapYears ?? 0,
      certificateHash
    });

    // Issue certificate on blockchain
    let txHash = null;
    try {
      txHash = await issueCertificateOnChain(rollNumber, studentDataJSON);
      console.log(`✅ Certificate issued on blockchain. Tx: ${txHash}`);
    } catch (blockchainError) {
      console.error("❌ Blockchain error details:", blockchainError);
      const errorMsg = blockchainError.message || "Unknown blockchain error";
      
      // Return detailed error that includes contract verification steps
      return res.status(500).json({ 
        error: `Failed to issue certificate on blockchain: ${errorMsg}`,
        details: "Please ensure: 1) Ganache is running on port 7545, 2) Contract is deployed, 3) CERTIFICATE_REGISTRY_ADDRESS is correct in .env"
      });
    }

    // Create student record
    const student = new Student({
      firstName,
      lastName,
      dob: new Date(dob),
      rollNumber,
      branch,
      yearOfJoining,
      yearOfPassing,
      cgpa: cgpa ?? null,
      educationGapYears: educationGapYears ?? 0,
      certificateHash,
      issuedBy: req.user.sub,
      status: "VALID",
      onChainTxHash: txHash,
      onChainIssuedAt: new Date()
    });

    await student.save();

    res.status(201).json({
      message: "Student added successfully",
      student: {
        id: student._id,
        firstName: student.firstName,
        lastName: student.lastName,
        rollNumber: student.rollNumber,
        certificateHash: student.certificateHash,
        status: student.status,
        onChainTxHash: student.onChainTxHash,
        onChainIssuedAt: student.onChainIssuedAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Revoke certificate (admin only)
router.post("/:studentId/revoke", authRequired, requireAdmin, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    if (student.status === "REVOKED") {
      return res.status(400).json({ error: "Certificate already revoked" });
    }

    // Revoke on blockchain
    const { revokeCertificateOnChain } = require("../blockchain/registry");
    try {
      await revokeCertificateOnChain(student.certificateHash);
    } catch (blockchainError) {
      console.error("Blockchain error:", blockchainError);
      return res.status(500).json({ error: "Failed to revoke certificate on blockchain" });
    }

    // Update student record
    student.status = "REVOKED";
    student.revokedAt = new Date();
    student.revokedBy = req.user.sub;
    await student.save();

    res.json({
      message: "Certificate revoked successfully",
      student: {
        id: student._id,
        status: student.status,
        revokedAt: student.revokedAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
