const mongoose = require("mongoose");

const storedSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    certificateHash: { type: String },
    studentSnapshot: { type: Object }, // snapshot of student data at time of storage
    certificates: [
      {
        id: { type: mongoose.Schema.Types.ObjectId },
        type: String,
        fileName: String,
        filePath: String,
        mimeType: String,
        uploadedAt: Date
      }
    ],
    source: { type: String, default: "blockchain" }
  },
  { timestamps: true }
);

module.exports = mongoose.models.EmployerStoredCertificate || mongoose.model("EmployerStoredCertificate", storedSchema);
