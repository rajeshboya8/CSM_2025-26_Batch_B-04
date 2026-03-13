const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  dob: {
    type: Date,
    required: true
  },
  rollNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  branch: {
    type: String,
    required: true,
    trim: true
  },
  yearOfJoining: {
    type: Number,
    required: true
  },
  yearOfPassing: {
    type: Number,
    required: true
  },
  cgpa: {
    type: Number,
    default: null
  },
  educationGapYears: {
    type: Number,
    default: 0
  },
  certificateHash: {
    type: String,
    required: true,
    unique: true
  },
  // On-chain issuance details
  onChainTxHash: {
    type: String
  },
  onChainIssuedAt: {
    type: Date
  },
  status: {
    type: String,
    enum: ["VALID", "REVOKED"],
    default: "VALID"
  },
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institute",
    required: true
  },
  issuedAt: {
    type: Date,
    default: Date.now
  },
  revokedAt: {
    type: Date
  },
  revokedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institute"
  }
}, {
  timestamps: true
});

// Indexes for faster search
studentSchema.index({ firstName: 1 });
studentSchema.index({ lastName: 1 });
// `rollNumber` and `certificateHash` are declared with `unique: true` on the field
// which creates the index automatically. Avoid duplicate index() declarations.
studentSchema.index({ dob: 1 });
studentSchema.index({ branch: 1, yearOfPassing: 1 });

module.exports = mongoose.models.Student || mongoose.model("Student", studentSchema);
