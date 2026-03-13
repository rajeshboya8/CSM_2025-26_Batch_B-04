const express = require("express");
const path = require("path");
const fs = require("fs");
const Student = require("../models/Student");
const CertificateFile = require("../models/CertificateFile");
const { authRequired } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// Middleware to check institute role
const requireInstitute = (req, res, next) => {
  if (req.user.role !== "institute") {
    return res.status(403).json({ error: "Access denied" });
  }
  next();
};

// Upload certificate files for a student
router.post(
  "/:studentId/upload",
  authRequired,
  requireInstitute,
  upload.array("certificates", 20), // Max 20 files
  async (req, res) => {
    try {
      const student = await Student.findById(req.params.studentId);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const uploadedFiles = [];

      for (const file of req.files) {
        const certificateType = req.body[`type_${file.fieldname}`] || req.body.certificateType || "backlog";

        const certificateFile = new CertificateFile({
          student: student._id,
          certificateType,
          fileName: file.originalname,
          filePath: `/uploads/certificates/${file.filename}`,
          fileSize: file.size,
          mimeType: file.mimetype,
          uploadedBy: req.user.sub
        });

        await certificateFile.save();
        uploadedFiles.push({
          id: certificateFile._id,
          type: certificateFile.certificateType,
          fileName: certificateFile.fileName,
          filePath: certificateFile.filePath
        });
      }

      res.status(201).json({
        message: "Certificates uploaded successfully",
        files: uploadedFiles
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Get certificate file
router.get("/file/:fileId", authRequired, async (req, res) => {
  try {
    const certificateFile = await CertificateFile.findById(req.params.fileId)
      .populate("student", "name rollNumber");

    if (!certificateFile) {
      return res.status(404).json({ error: "Certificate file not found" });
    }

    // Check access: Institute can access all, Employee needs to have paid
    if (req.user.role === "employee") {
      const EmployeeCertificateAccess = require("../models/EmployeeCertificateAccess");
      const hasAccess = await EmployeeCertificateAccess.findOne({
        employee: req.user.sub,
        certificateHash: certificateFile.student.certificateHash
      });

      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied. Payment required." });
      }
    }

    const filePath = path.join(__dirname, "../../", certificateFile.filePath);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File not found on server" });
    }

    res.setHeader("Content-Type", certificateFile.mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${certificateFile.fileName}"`);
    
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete certificate file (admin only)
router.delete("/file/:fileId", authRequired, requireInstitute, async (req, res) => {
  try {
    const certificateFile = await CertificateFile.findById(req.params.fileId);
    if (!certificateFile) {
      return res.status(404).json({ error: "Certificate file not found" });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, "../../", certificateFile.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await CertificateFile.findByIdAndDelete(req.params.fileId);

    res.json({ message: "Certificate file deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
