const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const { authRequired } = require("../middleware/auth");
const { razorpayKeyId, razorpayKeySecret } = require("../config");
const Payment = require("../models/Payment");
const EmployeeCertificateAccess = require("../models/EmployeeCertificateAccess");
const AuditLog = require("../models/AuditLog");
const Student = require("../models/Student");
const { verifyCertificateHash } = require("../blockchain/registry");

const router = express.Router();

const razorpayInstance =
  razorpayKeyId && razorpayKeySecret
    ? new Razorpay({ key_id: razorpayKeyId, key_secret: razorpayKeySecret })
    : null;

// Search and decide whether payment is needed
router.post("/search", authRequired, async (req, res) => {
  try {
    const { certificateHash } = req.body; // expected 0x... hex for bytes32

    const onChain = await verifyCertificateHash(certificateHash);
    if (!onChain.exists) {
      return res.status(404).json({ message: "Certificate not found on blockchain" });
    }

    // Find student by hash
    const student = await Student.findOne({ certificateHash });

    const existingAccess = await EmployeeCertificateAccess.findOne({
      employee: req.user.sub,
      certificateHash
    });

    if (existingAccess) {
      // Log access
      if (student) {
        await AuditLog.create({
          employee: req.user.sub,
          student: student._id,
          certificateHash,
          action: "viewed",
          ipAddress: req.ip,
          userAgent: req.get("user-agent")
        });
      }

      return res.json({
        status: "access_granted",
        certificate: onChain,
        student: student ? {
          id: student._id,
          name: student.name,
          rollNumber: student.rollNumber,
          branch: student.branch,
          yearOfPassing: student.yearOfPassing,
          status: student.status,
          issuedAt: student.issuedAt,
          revokedAt: student.revokedAt
        } : null
      });
    }

    return res.json({
      status: "payment_required",
      certificate: onChain,
      student: student ? {
        name: student.name,
        rollNumber: student.rollNumber,
        branch: student.branch,
        yearOfPassing: student.yearOfPassing,
        status: student.status
      } : null
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Search failed" });
  }
});

// Create Razorpay order
router.post("/create-order", authRequired, async (req, res) => {
  try {
    if (!razorpayInstance) {
      return res
        .status(500)
        .json({ message: "Razorpay is not configured on the server" });
    }
    const { certificateHash } = req.body;
    const amountInPaise = 5000; // ₹50 example

    const existing = await Payment.findOne({
      employee: req.user.sub,
      certificateHash
    });
    if (existing && existing.status === "paid") {
      return res.status(400).json({ message: "Already paid for this certificate" });
    }

    const order = await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: "INR",
      payment_capture: 1
    });

    const payment = await Payment.findOneAndUpdate(
      { employee: req.user.sub, certificateHash },
      {
        employee: req.user.sub,
        certificateHash,
        razorpayOrderId: order.id,
        amount: amountInPaise,
        currency: "INR",
        status: "created"
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: razorpayKeyId,
      paymentRecordId: payment._id
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to create order" });
  }
});

// Verify payment webhook or frontend callback
router.post("/verify-payment", authRequired, async (req, res) => {
  try {
    const {
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
      certificateHash
    } = req.body;

    const signData = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac("sha256", razorpayKeySecret)
      .update(signData)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    const payment = await Payment.findOneAndUpdate(
      { employee: req.user.sub, certificateHash },
      {
        razorpayPaymentId,
        status: "paid"
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ message: "Payment record not found" });
    }

    await EmployeeCertificateAccess.findOneAndUpdate(
      { employee: req.user.sub, certificateHash },
      { employee: req.user.sub, certificateHash },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.json({ message: "Payment verified and access granted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to verify payment" });
  }
});

// List previously verified certificates
router.get("/my-certificates", authRequired, async (req, res) => {
  try {
    const accessList = await EmployeeCertificateAccess.find({
      employee: req.user.sub
    })
      .populate({
        path: "student",
        select: "name rollNumber branch yearOfPassing status certificateHash"
      })
      .sort({ createdAt: -1 });

    return res.json({
      certificates: accessList.map(access => ({
        id: access._id,
        certificateHash: access.certificateHash,
        student: access.student,
        accessedAt: access.createdAt
      }))
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to load certificates" });
  }
});

// Download verification report (PDF)
router.get("/report/:certificateHash", authRequired, async (req, res) => {
  try {
    const { certificateHash } = req.params;

    // Check access
    const access = await EmployeeCertificateAccess.findOne({
      employee: req.user.sub,
      certificateHash
    });

    if (!access) {
      return res.status(403).json({ message: "Access denied. Payment required." });
    }

    const student = await Student.findOne({ certificateHash });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const onChain = await verifyCertificateHash(certificateHash);

    // Log report download
    await AuditLog.create({
      employee: req.user.sub,
      student: student._id,
      certificateHash,
      action: "downloaded_report",
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });

    // Generate PDF report (simplified - return JSON for now, frontend can generate PDF)
    res.json({
      report: {
        student: {
          name: student.name,
          rollNumber: student.rollNumber,
          branch: student.branch,
          yearOfPassing: student.yearOfPassing
        },
        certificate: {
          hash: certificateHash,
          status: student.status,
          issuedAt: student.issuedAt,
          revokedAt: student.revokedAt,
          blockchainVerified: onChain.exists,
          blockchainRevoked: onChain.revoked
        },
        verification: {
          verifiedBy: req.user.sub,
          verifiedAt: access.createdAt
        },
        timestamp: new Date()
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to generate report" });
  }
});

module.exports = router;

// -----------------------------------------------------------------------------
// Employer: Store retrieved certificate in employer DB (after payment)
// POST /api/verification/store
// Body: { temporaryHash: string }
// -----------------------------------------------------------------------------

router.post('/store', authRequired, async (req, res) => {
  try {
    if (req.user.role !== 'employee') {
      return res.status(403).json({ message: 'Employee access required' });
    }

    const { temporaryHash } = req.body;
    if (!temporaryHash) {
      return res.status(400).json({ message: 'temporaryHash is required' });
    }

    // Find certificate request and validate ownership/payment/expiry
    const CertificateRequest = require('../models/CertificateRequest');
    const EmployerStoredCertificate = require('../models/EmployerStoredCertificate');
    const CertificateFile = require('../models/CertificateFile');
    const Student = require('../models/Student');

    const request = await CertificateRequest.findOne({ temporaryHash, employeeId: req.user.sub, status: 'APPROVED' });
    if (!request) {
      return res.status(404).json({ message: 'Approved request not found for this hash' });
    }

    if (!request.isPaid) {
      return res.status(403).json({ message: 'Payment required before storing certificate' });
    }

    if (new Date() > new Date(request.temporaryHashExpiry)) {
      return res.status(403).json({ message: 'Temporary hash expired' });
    }

    // Resolve student
    let student = null;
    if (request.studentId) student = await Student.findById(request.studentId);
    if (!student) {
      student = await Student.findOne({
        firstName: request.studentFirstName,
        lastName: request.studentLastName,
        dob: request.studentDOB
      });
    }

    if (!student) return res.status(404).json({ message: 'Student not found' });

    // Get certificate files
    const certificates = await CertificateFile.find({ student: student._id })
      .select('certificateType fileName filePath mimeType createdAt')
      .sort({ certificateType: 1 });

    // Build snapshot
    const snapshot = {
      firstName: student.firstName,
      lastName: student.lastName,
      rollNumber: student.rollNumber,
      branch: student.branch,
      yearOfPassing: student.yearOfPassing,
      dob: student.dob,
      status: student.status,
      onChainTxHash: student.onChainTxHash || null
    };

    const stored = new EmployerStoredCertificate({
      employee: req.user.sub,
      student: student._id,
      certificateHash: student.certificateHash,
      studentSnapshot: snapshot,
      certificates: certificates.map(c => ({
        id: c._id,
        type: c.certificateType,
        fileName: c.fileName,
        filePath: c.filePath,
        mimeType: c.mimeType,
        uploadedAt: c.createdAt
      })),
      source: 'blockchain'
    });

    await stored.save();

    // Log audit
    const AuditLog = require('../models/AuditLog');
    await AuditLog.create({
      employee: req.user.sub,
      student: student._id,
      certificateHash: student.certificateHash,
      action: 'stored_certificate',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    return res.json({ message: 'Certificate stored for employer', id: stored._id });
  } catch (err) {
    console.error('Store certificate error:', err);
    return res.status(500).json({ message: 'Failed to store certificate' });
  }
});


