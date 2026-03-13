const mongoose = require('mongoose');

const certificateRequestSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: false
  },
  rollNumber: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  studentFirstName: {
    type: String,
    required: false
  },
  studentLastName: {
    type: String,
    required: false
  },
  studentDOB: {
    type: Date,
    required: true
  },
  yearOfPassOut: {
    type: Number,
    required: false
  },
  companyName: {
    type: String,
    required: false
  },
  purpose: {
    type: String,
    required: false
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  rejectionReason: String,
  temporaryHash: String,
  temporaryHashExpiry: Date,
  
  // NEW PAYMENT FIELDS:
  isPaid: {
    type: Boolean,
    default: false
  },
  paidAt: Date,
  paymentRequired: {
    type: Boolean,
    default: true
  },
  amount: {
    type: Number,
    default: 500
  }
}, {
  timestamps: true
});

certificateRequestSchema.index({ employeeId: 1, status: 1 });
certificateRequestSchema.index({ temporaryHash: 1 });
certificateRequestSchema.index({ rollNumber: 1, studentDOB: 1 });

module.exports = mongoose.models.CertificateRequest || mongoose.model('CertificateRequest', certificateRequestSchema);