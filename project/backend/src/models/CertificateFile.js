const mongoose = require("mongoose");

const certificateFileSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  certificateType: {
    type: String,
    enum: ["semester_1", "semester_2", "semester_3", "semester_4", "semester_5", "semester_6", "semester_7", "semester_8", "final", "backlog"],
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institute",
    required: true
  }
}, {
  timestamps: true
});

certificateFileSchema.index({ student: 1, certificateType: 1 });

module.exports = mongoose.models.CertificateFile || mongoose.model("CertificateFile", certificateFileSchema);
