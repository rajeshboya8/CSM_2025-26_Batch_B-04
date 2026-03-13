const mongoose = require("mongoose");

const accessSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    certificateHash: { type: String, required: true }
  },
  { timestamps: true }
);

accessSchema.index({ employee: 1, certificateHash: 1 }, { unique: true });

module.exports = mongoose.models.EmployeeCertificateAccess || mongoose.model("EmployeeCertificateAccess", accessSchema);

