const mongoose = require("mongoose");

const temporaryHashAccessSchema = new mongoose.Schema(
  {
    // Reference to certificate request
    certificateRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CertificateRequest",
      required: true,
      index: true
    },

    // Hash code used for verification
    temporaryHash: {
      type: String,
      required: true,
      index: true
    },

    // Employee accessing the certificate
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    // Student whose certificate is being accessed
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    // Verification details
    accessedAt: {
      type: Date,
      default: Date.now,
      index: true
    },

    ipAddress: String,
    userAgent: String,

    // Blockchain data snapshot at time of access
    blockchainHash: String,
    blockchainData: {
      type: String, // JSON string of student data
      default: null
    },

    // Verification status
    verificationStatus: {
      type: String,
      enum: ["verified", "expired", "invalid", "not_found"],
      default: "verified"
    },

    // Rate limiting
    attemptCount: {
      type: Number,
      default: 1
    },

    // TTL: Auto-delete after 30 days
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      index: { expireAfterSeconds: 0 }
    }
  },
  { timestamps: true }
);

// Index for finding access logs
temporaryHashAccessSchema.index({ certificateRequest: 1, createdAt: -1 });
temporaryHashAccessSchema.index({ temporaryHash: 1, accessedAt: -1 });

module.exports = mongoose.models.TemporaryHashAccess || mongoose.model("TemporaryHashAccess", temporaryHashAccessSchema);
