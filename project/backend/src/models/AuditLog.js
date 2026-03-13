const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  certificateHash: {
    type: String,
    required: true
  },
  action: {
    type: String,
    enum: ["viewed", "downloaded_report"],
    default: "viewed"
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  }
}, {
  timestamps: true
});

auditLogSchema.index({ employee: 1, createdAt: -1 });
auditLogSchema.index({ student: 1, createdAt: -1 });
auditLogSchema.index({ certificateHash: 1 });

module.exports = mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
