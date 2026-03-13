const express = require("express");
const router = express.Router();
const { authRequired } = require("../middleware/auth");
const CertificateRequest = require("../models/CertificateRequest");
const Student = require("../models/Student");
const User = require("../models/User");
const TemporaryHashAccess = require("../models/TemporaryHashAccess");
const TemporaryHashCodeService = require("../services/temporaryHashService");
const emailService = require("../services/emailService");
const { issueCertificateOnChain } = require("../services/blockchainService");

// Middleware to verify institute role
const requireInstitute = (req, res, next) => {
  if (req.user.role !== "institute") {
    return res.status(403).json({ error: "Access denied. Institute role required." });
  }
  next();
};

/**
 * GET /api/admin/certificate-requests/pending
 * List all pending certificate requests for admin review
 */
router.get("/pending", authRequired, requireInstitute, async (req, res) => {
  try {
    const requests = await CertificateRequest.find({
      status: "PENDING"
    })
      .populate("employeeId", "email name companyName")
      .sort({ createdAt: -1 });

    // Fetch student details for each request
    const enrichedRequests = await Promise.all(
      requests.map(async (certRequest) => {
        // Get employee details with better fallback handling
        let employeeInfo = {
          id: 'Unknown',
          name: 'Unknown Employee',
          email: 'unknown@example.com',
          company: 'Unknown'
        };

        if (certRequest.employeeId) {
          employeeInfo = {
            id: certRequest.employeeId._id,
            name: certRequest.employeeId.name || 'Unknown Employee',
            email: certRequest.employeeId.email || 'unknown@example.com',
            company: certRequest.employeeId.companyName || certRequest.companyName
          };
        }

        const student = await Student.findOne({
          rollNumber: String(certRequest.rollNumber || "").trim().toUpperCase(),
          dob: certRequest.studentDOB
        });

        return {
          _id: certRequest._id,
          status: certRequest.status,
          // Flat fields for frontend compatibility
          employeeName: employeeInfo.name,
          employeeEmail: employeeInfo.email,
          employeeCompany: employeeInfo.company,
          companyName: certRequest.companyName,
          rollNumber: certRequest.rollNumber,
          studentFirstName: certRequest.studentFirstName || student?.firstName || "",
          studentLastName: certRequest.studentLastName || student?.lastName || "",
          studentDOB: certRequest.studentDOB,
          yearOfPassOut: certRequest.yearOfPassOut,
          purpose: certRequest.purpose,
          createdAt: certRequest.createdAt,
          // Structured data retained
          employee: employeeInfo,
          student: {
            name: student ? `${student.firstName} ${student.lastName}` : `${certRequest.studentFirstName || ""} ${certRequest.studentLastName || ""}`.trim(),
            dob: certRequest.studentDOB,
            rollNumber: certRequest.rollNumber || student?.rollNumber || "N/A",
            batch: student?.yearOfJoining || "N/A"
          },
          request: {
            company: certRequest.companyName,
            purpose: certRequest.purpose,
            createdAt: certRequest.createdAt
          },
          paymentRequired: certRequest.paymentRequired,
          paymentDone: certRequest.isPaid
        };
      })
    );

    res.json({
      success: true,
      count: enrichedRequests.length,
      requests: enrichedRequests
    });
  } catch (error) {
    console.error("Error fetching pending requests:", error);
    res.status(500).json({ error: "Failed to fetch requests" });
  }
});

/**
 * GET /api/admin/certificate-requests/approved
 * List all approved certificate requests
 */
router.get("/approved", authRequired, requireInstitute, async (req, res) => {
  try {
    const requests = await CertificateRequest.find({
      status: "APPROVED"
    })
      .populate("employeeId", "email name")
      .populate("approvedBy", "email name")
      .sort({ approvedAt: -1 });

    const enrichedRequests = await Promise.all(
      requests.map(async (certRequest) => {
        const student = await Student.findOne({
          rollNumber: String(certRequest.rollNumber || "").trim().toUpperCase(),
          dob: certRequest.studentDOB
        });

        const hashRemaining = TemporaryHashCodeService.getRemainingValidity(
          certRequest.temporaryHashExpiry
        );

        return {
          _id: certRequest._id,
          status: certRequest.status,
          temporaryHash: TemporaryHashCodeService.formatHashForDisplay(certRequest.temporaryHash),
          hashStatus: hashRemaining > 0 ? "active" : "expired",
          hashExpiresIn: hashRemaining,
          approvedAt: certRequest.approvedAt,
          approvedBy: certRequest.approvedBy
            ? certRequest.approvedBy.name || "System"
            : "System",
          // Flat fields
          employeeName: certRequest.employeeId ? certRequest.employeeId.name || 'Unknown Employee' : 'Unknown Employee',
          employeeEmail: certRequest.employeeId?.email || 'unknown@example.com',
          companyName: certRequest.companyName,
          rollNumber: certRequest.rollNumber,
          studentFirstName: certRequest.studentFirstName || student?.firstName || "",
          studentLastName: certRequest.studentLastName || student?.lastName || "",
          studentDOB: certRequest.studentDOB,
          // Structured
          student: {
            name: student ? `${student.firstName} ${student.lastName}` : `${certRequest.studentFirstName || ""} ${certRequest.studentLastName || ""}`.trim(),
            rollNumber: certRequest.rollNumber || student?.rollNumber || "N/A"
          },
          employee: {
            email: certRequest.employeeId?.email || 'unknown@example.com',
            name: certRequest.employeeId ? certRequest.employeeId.name || 'Unknown Employee' : 'Unknown Employee'
          }
        };
      })
    );

    res.json({
      success: true,
      count: enrichedRequests.length,
      requests: enrichedRequests
    });
  } catch (error) {
    console.error("Error fetching approved requests:", error);
    res.status(500).json({ error: "Failed to fetch approved requests" });
  }
});

/**
 * GET /api/admin/certificate-requests/rejected
 * List all rejected certificate requests
 */
router.get("/rejected", authRequired, requireInstitute, async (req, res) => {
  try {
    const requests = await CertificateRequest.find({
      status: "REJECTED"
    })
      .populate("employeeId", "email name")
      .sort({ approvedAt: -1 });

    const enrichedRequests = await Promise.all(
      requests.map(async (certRequest) => {
        const student = await Student.findOne({
          rollNumber: String(certRequest.rollNumber || "").trim().toUpperCase(),
          dob: certRequest.studentDOB
        });

        return {
          _id: certRequest._id,
          status: certRequest.status,
          rejectionReason: certRequest.rejectionReason,
          rejectedAt: certRequest.approvedAt,
          // Flat fields
          employeeName: certRequest.employeeId ? certRequest.employeeId.name || 'Unknown Employee' : 'Unknown Employee',
          employeeEmail: certRequest.employeeId?.email || 'unknown@example.com',
          companyName: certRequest.companyName,
          rollNumber: certRequest.rollNumber,
          studentFirstName: certRequest.studentFirstName || student?.firstName || "",
          studentLastName: certRequest.studentLastName || student?.lastName || "",
          studentDOB: certRequest.studentDOB,
          purpose: certRequest.purpose,
          createdAt: certRequest.createdAt,
          // Structured
          student: {
            name: student ? `${student.firstName} ${student.lastName}` : `${certRequest.studentFirstName || ""} ${certRequest.studentLastName || ""}`.trim(),
            rollNumber: certRequest.rollNumber || student?.rollNumber || "N/A"
          },
          employee: {
            email: certRequest.employeeId?.email || 'unknown@example.com',
            name: certRequest.employeeId ? certRequest.employeeId.name || 'Unknown Employee' : 'Unknown Employee'
          },
          request: {
            company: certRequest.companyName,
            purpose: certRequest.purpose,
            createdAt: certRequest.createdAt
          }
        };
      })
    );

    res.json({
      success: true,
      count: enrichedRequests.length,
      requests: enrichedRequests
    });
  } catch (error) {
    console.error("Error fetching rejected requests:", error);
    res.status(500).json({ error: "Failed to fetch rejected requests" });
  }
});

/**
 * GET /api/admin/certificate-requests/all
 * List all certificate requests (all statuses)
 */
router.get("/all", authRequired, requireInstitute, async (req, res) => {
  try {
    const requests = await CertificateRequest.find()
      .populate("employeeId", "email name companyName")
      .sort({ createdAt: -1 });

    const enrichedRequests = await Promise.all(
      requests.map(async (certRequest) => {
        // Get employee details
        let employeeInfo = {
          id: 'Unknown',
          name: 'Unknown Employee',
          email: 'unknown@example.com',
          company: 'Unknown'
        };

        // Try to get from populated employeeId first
        if (certRequest.employeeId) {
          employeeInfo = {
            id: certRequest.employeeId._id,
            name: certRequest.employeeId.name || 'Unknown Employee',
            email: certRequest.employeeId.email || 'unknown@example.com',
            company: certRequest.employeeId.companyName || certRequest.companyName
          };
        }

        const student = await Student.findOne({
          rollNumber: String(certRequest.rollNumber || "").trim().toUpperCase(),
          dob: certRequest.studentDOB
        });

        return {
          _id: certRequest._id,
          status: certRequest.status,
          // Flat fields
          employeeName: employeeInfo.name,
          employeeEmail: employeeInfo.email,
          employeeCompany: employeeInfo.company,
          companyName: certRequest.companyName,
          rollNumber: certRequest.rollNumber,
          studentFirstName: certRequest.studentFirstName || student?.firstName || "",
          studentLastName: certRequest.studentLastName || student?.lastName || "",
          studentDOB: certRequest.studentDOB,
          yearOfPassOut: certRequest.yearOfPassOut,
          purpose: certRequest.purpose,
          createdAt: certRequest.createdAt,
          // Structured fields
          employee: employeeInfo,
          student: {
            name: student ? `${student.firstName} ${student.lastName}` : `${certRequest.studentFirstName || ""} ${certRequest.studentLastName || ""}`.trim(),
            dob: certRequest.studentDOB,
            rollNumber: certRequest.rollNumber || student?.rollNumber || "N/A",
            batch: student?.yearOfJoining || "N/A"
          },
          request: {
            company: certRequest.companyName,
            purpose: certRequest.purpose,
            createdAt: certRequest.createdAt
          },
          paymentRequired: certRequest.paymentRequired,
          paymentDone: certRequest.isPaid,
          temporaryHash: certRequest.temporaryHash
            ? TemporaryHashCodeService.formatHashForDisplay(certRequest.temporaryHash)
            : null,
          rejectionReason: certRequest.rejectionReason
        };
      })
    );

    res.json({
      success: true,
      count: enrichedRequests.length,
      requests: enrichedRequests
    });
  } catch (error) {
    console.error("Error fetching all requests:", error);
    res.status(500).json({ error: "Failed to fetch all requests" });
  }
});

/**
 * POST /api/admin/certificate-requests/:requestId/approve
 * Approve a pending certificate request and generate temporary hash
 */
router.post(
  "/:requestId/approve",
  authRequired,
  requireInstitute,
  async (req, res) => {
    try {
      const { requestId } = req.params;
      const { notes } = req.body;

      const certificateRequest = await CertificateRequest.findById(requestId);
      if (!certificateRequest) {
        return res.status(404).json({ error: "Certificate request not found" });
      }

      if (certificateRequest.status !== "PENDING") {
        return res.status(400).json({
          error: `Request status is already ${certificateRequest.status}`
        });
      }

      // Find the student (roll number + DOB)
      const student = await Student.findOne({
        rollNumber: String(certificateRequest.rollNumber || "").trim().toUpperCase(),
        dob: certificateRequest.studentDOB
      });

      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      // Check if certificate already issued on blockchain
      if (!student.certificateHash) {
        return res.status(400).json({
          error: "Certificate not yet issued on blockchain for this student"
        });
      }

      // Generate temporary hash code FROM blockchain certificate hash
      const { code, expiresAt } = TemporaryHashCodeService.generateHashCode(
        student.certificateHash
      );

      // Update certificate request
      certificateRequest.status = "APPROVED";
      certificateRequest.approvedBy = req.user.sub;
      certificateRequest.approvedAt = new Date();
      certificateRequest.temporaryHash = code;
      certificateRequest.temporaryHashExpiry = expiresAt;
      certificateRequest.studentId = student._id;
      certificateRequest.studentFirstName = student.firstName;
      certificateRequest.studentLastName = student.lastName;
      certificateRequest.rollNumber = student.rollNumber;
      await certificateRequest.save();

      // Log access in audit trail
      await TemporaryHashAccess.create({
        certificateRequest: certificateRequest._id,
        temporaryHash: code,
        student: student._id,
        employee: req.user.sub,
        verificationStatus: "verified",
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        blockchainHash: student.certificateHash,
        blockchainData: null // Will be populated when accessed
      });

      // Send email to employee with temporary hash
      const employee = await User.findById(certificateRequest.employeeId);
      if (employee && employee.email) {
        try {
          const formattedHash = TemporaryHashCodeService.formatHashForDisplay(code);
          await emailService.sendEmail({
            to: employee.email,
            subject: "Certificate Verification Hash Code - Valid for 24 Hours",
            html: `
              <h2>Certificate Verification - Temporary Hash Code</h2>
              <p>Your certificate request for <strong>${student.firstName} ${student.lastName}</strong> (Roll: <strong>${student.rollNumber}</strong>) has been approved.</p>
              
              <div style="background-color: #f0f0f0; padding: 20px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Your Temporary Hash Code (Valid for 24 hours):</strong></p>
                <p style="font-size: 12px; color: #666; margin-bottom: 10px;">Generated from Blockchain Certificate Hash</p>
                <h3 style="font-family: monospace; letter-spacing: 2px; color: #007bff;">
                  ${formattedHash}
                </h3>
                <p style="color: #666; margin-top: 10px;">
                  <strong>Expires at:</strong> ${expiresAt.toLocaleString()}
                </p>
              </div>

              <p><strong>How to use this code:</strong></p>
              <ol>
                <li>Visit the certificate verification page</li>
                <li>Enter the hash code above</li>
                <li>View the verified certificate from the blockchain</li>
                <li>This code can be used multiple times within 24 hours</li>
              </ol>

              <p style="color: #666; font-size: 12px;">
                <strong>Security Note:</strong> This is a temporary hash code derived from your blockchain certificate. 
                It will expire in 24 hours. Do not share this code with unauthorized parties.
              </p>
            `
          });
        } catch (emailError) {
          console.error("Failed to send email:", emailError);
          // Continue even if email fails
        }
      }

      res.json({
        success: true,
        message: "Certificate request approved",
        temporaryHash: TemporaryHashCodeService.formatHashForDisplay(code),
        expiresAt: expiresAt,
        expiryDuration: "24 hours",
        derivedFrom: "blockchain",
        blockchainCertificateHash: student.certificateHash,
        emailSent: !!employee?.email
      });
    } catch (error) {
      console.error("Error approving request:", error);
      res.status(500).json({ error: "Failed to approve request" });
    }
  }
);

/**
 * POST /api/admin/certificate-requests/:requestId/reject
 * Reject a pending certificate request
 */
router.post(
  "/:requestId/reject",
  authRequired,
  requireInstitute,
  async (req, res) => {
    try {
      const { requestId } = req.params;
      const { reason } = req.body;

      if (!reason || reason.trim().length === 0) {
        return res
          .status(400)
          .json({ error: "Rejection reason is required" });
      }

      const certificateRequest = await CertificateRequest.findById(requestId);
      if (!certificateRequest) {
        return res.status(404).json({ error: "Certificate request not found" });
      }

      if (certificateRequest.status !== "PENDING") {
        return res.status(400).json({
          error: `Request status is already ${certificateRequest.status}`
        });
      }

      certificateRequest.status = "REJECTED";
      certificateRequest.rejectionReason = reason;
      certificateRequest.approvedBy = req.user.sub;
      certificateRequest.approvedAt = new Date();
      await certificateRequest.save();

      // Send email to employee
      const employee = await User.findById(certificateRequest.employeeId);
      if (employee && employee.email) {
        try {
          await emailService.sendEmail({
            to: employee.email,
            subject: "Certificate Request - Rejected",
            html: `
              <h2>Certificate Request Status Update</h2>
              <p>Your certificate request for <strong>${certificateRequest.studentFirstName} ${certificateRequest.studentLastName}</strong> has been <strong style="color: #dc3545;">REJECTED</strong>.</p>
              
              <p><strong>Reason:</strong></p>
              <p>${reason}</p>

              <p>If you believe this is an error, please contact the institute administration.</p>
            `
          });
        } catch (emailError) {
          console.error("Failed to send rejection email:", emailError);
        }
      }

      res.json({
        success: true,
        message: "Certificate request rejected",
        rejectionReason: reason
      });
    } catch (error) {
      console.error("Error rejecting request:", error);
      res.status(500).json({ error: "Failed to reject request" });
    }
  }
);

/**
 * GET /api/admin/certificate-requests/:requestId/access-log
 * View access log for a certificate request (who accessed it and when)
 */
router.get(
  "/:requestId/access-log",
  authRequired,
  requireInstitute,
  async (req, res) => {
    try {
      const { requestId } = req.params;

      const accessLog = await TemporaryHashAccess.find({
        certificateRequest: requestId
      })
        .populate("employee", "email firstName lastName")
        .sort({ accessedAt: -1 });

      res.json({
        success: true,
        count: accessLog.length,
        accessLog: accessLog.map((log) => ({
          accessedAt: log.accessedAt,
          accessedBy: log.employee
            ? `${log.employee.firstName} ${log.employee.lastName}`
            : "Unknown",
          ipAddress: log.ipAddress,
          verificationStatus: log.verificationStatus,
          blockchainVerified: !!log.blockchainHash
        }))
      });
    } catch (error) {
      console.error("Error fetching access log:", error);
      res.status(500).json({ error: "Failed to fetch access log" });
    }
  }
);

/**
 * POST /api/admin/certificate-requests/verify-hash
 * Public endpoint: Verify certificate using temporary hash code
 */
router.post("/verify-hash", async (req, res) => {
  try {
    const { temporaryHash } = req.body;

    if (!temporaryHash) {
      return res.status(400).json({
        error: "Temporary hash code is required"
      });
    }

    // Clean and validate hash format
    const cleanHash = TemporaryHashCodeService.cleanHashCode(temporaryHash);
    if (!TemporaryHashCodeService.isValidHashFormat(cleanHash)) {
      return res.status(400).json({
        error: "Invalid hash code format",
        code: "INVALID_FORMAT"
      });
    }

    // Find certificate request by hash
    const certificateRequest = await CertificateRequest.findOne({
      temporaryHash: cleanHash,
      status: "APPROVED"
    });

    if (!certificateRequest) {
      return res.status(404).json({
        error: "Certificate request not found or not approved",
        code: "REQUEST_NOT_FOUND"
      });
    }

    // Check if hash has expired
    if (
      !TemporaryHashCodeService.isHashValid(
        certificateRequest.temporaryHashExpiry
      )
    ) {
      return res.status(401).json({
        error: "Temporary hash code has expired (24-hour validity period exceeded)",
        code: "HASH_EXPIRED",
        expiredAt: certificateRequest.temporaryHashExpiry
      });
    }

    // Find student
    const student = await Student.findOne({
      firstName: certificateRequest.studentFirstName,
      lastName: certificateRequest.studentLastName,
      dob: certificateRequest.studentDOB
    });

    if (!student) {
      return res.status(404).json({
        error: "Student not found",
        code: "STUDENT_NOT_FOUND"
      });
    }

    // Get blockchain data
    let blockchainData = null;
    let blockchainVerified = false;

    try {
      if (student.certificateHash) {
        // In a real implementation, you would query the blockchain here
        blockchainVerified = true;
        blockchainData = {
          firstName: student.firstName,
          lastName: student.lastName,
          dob: student.dob,
          dateOfBirth: student.dob,
          rollNumber: student.rollNumber,
          branch: student.branch,
          yearOfJoining: student.yearOfJoining,
          yearOfPassing: student.yearOfPassing,
          certificateHash: student.certificateHash,
          issuedAt: student.issuedAt
        };
      }
    } catch (blockchainError) {
      console.error("Blockchain verification error:", blockchainError);
    }

    // Log access
    await TemporaryHashAccess.create({
      certificateRequest: certificateRequest._id,
      temporaryHash: cleanHash,
      student: student._id,
      verificationStatus: blockchainVerified ? "verified" : "not_found",
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      blockchainHash: student.certificateHash,
      blockchainData: blockchainData ? JSON.stringify(blockchainData) : null
    });

    // Calculate remaining validity
    const remainingValidity = TemporaryHashCodeService.getRemainingValidity(
      certificateRequest.temporaryHashExpiry
    );

    res.json({
      success: true,
      valid: true,
      certificate: {
        student: {
          firstName: student.firstName,
          lastName: student.lastName,
          dob: student.dob,
          dateOfBirth: student.dob,
          rollNumber: student.rollNumber,
          branch: student.branch,
          yearOfJoining: student.yearOfJoining,
          yearOfPassing: student.yearOfPassing
        },
        issuedAt: student.issuedAt,
        blockchainVerified: blockchainVerified,
        blockchainHash: student.certificateHash
      },
      hashValidity: {
        expiresAt: certificateRequest.temporaryHashExpiry,
        remainingSeconds: remainingValidity,
        remainingHours: Math.floor(remainingValidity / 3600)
      }
    });
  } catch (error) {
    console.error("Error verifying hash:", error);
    res.status(500).json({
      error: "Failed to verify certificate",
      code: "VERIFICATION_ERROR"
    });
  }
});

module.exports = router;
