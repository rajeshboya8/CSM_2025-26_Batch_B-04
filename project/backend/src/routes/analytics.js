const express = require("express");
const Student = require("../models/Student");
const Payment = require("../models/Payment");
const AuditLog = require("../models/AuditLog");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

// Middleware to check admin role
const requireAdmin = async (req, res, next) => {
  if (req.user.role !== "institute" || req.user.instituteRole !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

// Get dashboard analytics
router.get("/dashboard", authRequired, requireAdmin, async (req, res) => {
  try {
    const CertificateRequest = require("../models/CertificateRequest");
    
    const [
      totalStudents,
      certificatesIssued,
      revokedCertificates,
      branchWiseCount,
      yearWiseCount,
      totalRevenue,
      monthlyVerifications
    ] = await Promise.all([
      // Total Students = count all students
      Student.countDocuments(),
      // Certificates Issued = count approved certificate requests where isPaid = true
      CertificateRequest.countDocuments({ status: "APPROVED", isPaid: true }),
      // Certificates Revoked = count certificate requests where status is REJECTED OR count revoked students
      CertificateRequest.countDocuments({ status: "REJECTED" }),
      // Branch-wise distribution (case-insensitive) - aggregate students by branch
      Student.aggregate([
        {
          $group: {
            _id: { $toUpper: "$branch" },
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]),
      Student.aggregate([
        { $group: { _id: "$yearOfPassing", count: { $sum: 1 } } },
        { $sort: { _id: -1 } }
      ]),
      // Revenue = sum of amounts from certificate requests with status APPROVED and isPaid = true
      CertificateRequest.aggregate([
        { $match: { status: "APPROVED", isPaid: true } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      AuditLog.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { "_id.year": -1, "_id.month": -1 } },
        { $limit: 12 }
      ])
    ]);

    // Most verified branch
    const mostVerifiedBranch = await AuditLog.aggregate([
      { $lookup: { from: "students", localField: "student", foreignField: "_id", as: "student" } },
      { $unwind: "$student" },
      {
        $group: {
          _id: { $toUpper: "$student.branch" },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);

    res.json({
      totalStudents,
      totalCertificates: certificatesIssued,
      revokedCertificates,
      branchWiseCount: branchWiseCount.map(b => ({ branch: b._id, count: b.count })),
      yearWiseCount: yearWiseCount.map(y => ({ year: y._id, count: y.count })),
      mostVerifiedBranch: mostVerifiedBranch.length > 0 ? {
        branch: mostVerifiedBranch[0]._id,
        count: mostVerifiedBranch[0].count
      } : null,
      monthlyVerifications: monthlyVerifications.map(m => ({
        year: m._id.year,
        month: m._id.month,
        count: m.count
      })),
      totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get verification activity timeline
router.get("/activity-timeline", authRequired, requireAdmin, async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const activities = await AuditLog.find()
      .populate("employee", "name email companyName")
      .populate("student", "name rollNumber branch")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      activities: activities.map(activity => ({
        id: activity._id,
        employee: {
          name: activity.employee.name,
          email: activity.employee.email,
          company: activity.employee.companyName
        },
        student: {
          name: activity.student.name,
          rollNumber: activity.student.rollNumber,
          branch: activity.student.branch
        },
        certificateHash: activity.certificateHash,
        action: activity.action,
        timestamp: activity.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
