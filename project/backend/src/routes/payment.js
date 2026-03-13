const express = require('express');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const CertificateRequest = require('../models/CertificateRequest');
const Student = require('../models/Student');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// Middleware to check employee role
const requireEmployee = (req, res, next) => {
  if (req.user.role !== 'employee') {
    return res.status(403).json({ error: 'Employee access required' });
  }
  next();
};

// MOCK: Create payment order (simulates Razorpay)
router.post('/create-order', authRequired, requireEmployee, async (req, res) => {
  try {
    const { requestId } = req.body;

    console.log('📦 Create order request:', { requestId, userId: req.user.id, email: req.user.email });

    if (!requestId) {
      return res.status(400).json({ error: 'Request ID is required' });
    }

    // Verify request exists and is approved
    const certificateRequest = await CertificateRequest.findById(requestId).populate('employeeId');
    
    if (!certificateRequest) {
      console.error(`❌ Certificate request not found: ${requestId}`);
      return res.status(404).json({ error: 'Certificate request not found' });
    }

    console.log('✅ Certificate request found:', {
      status: certificateRequest.status,
      employeeId: certificateRequest.employeeId?._id,
      studentName: `${certificateRequest.studentFirstName} ${certificateRequest.studentLastName}`
    });

    // Check status - case insensitive
    const status = certificateRequest.status?.toUpperCase();
    if (status !== 'APPROVED') {
      console.error(`❌ Request not approved. Status: ${certificateRequest.status}`);
      return res.status(400).json({ 
        error: `Certificate request status is ${certificateRequest.status}. Must be APPROVED to pay.`,
        currentStatus: certificateRequest.status
      });
    }

    // Compare both as strings to handle ObjectId properly
    const requestEmployeeId = certificateRequest.employeeId?._id?.toString() || certificateRequest.employeeId?.toString();
    const userId = req.user.id ? req.user.id.toString() : null;
    
    console.log('🔐 Authorization check:', { requestEmployeeId, userId, match: requestEmployeeId === userId });
    
    if (!userId || requestEmployeeId !== userId) {
      console.error(`❌ Unauthorized access. Employee mismatch.`);
      return res.status(403).json({ 
        error: 'This certificate request belongs to a different employee. Unauthorized access.',
        detail: `Expected: ${requestEmployeeId}, Got: ${userId}`
      });
    }

    // Check if payment already exists and is completed
    const existingPayment = await Payment.findOne({
      requestId,
      employeeId: req.user.id,
      status: 'COMPLETED'
    });

    if (existingPayment) {
      console.log('⚠️  Payment already completed for this request');
      return res.status(400).json({ 
        error: 'Payment already completed for this request',
        paymentId: existingPayment._id
      });
    }

    // MOCK: Create fake order ID (instead of Razorpay)
    const amount = 500; // ₹500
    const mockOrderId = `mock_order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create payment record
    const payment = new Payment({
      requestId,
      employeeId: req.user.id,
      amount,
      currency: 'INR',
      razorpayOrderId: mockOrderId, // Using mock ID
      status: 'PENDING'
    });

    await payment.save();

    console.log('✅ Payment order created successfully:', { orderId: mockOrderId, paymentId: payment._id });

    res.json({
      success: true,
      orderId: mockOrderId,
      amount: amount,
      currency: 'INR',
      paymentId: payment._id,
      isMockPayment: true // Flag to indicate this is mock
    });

  } catch (error) {
    console.error('❌ Create order error:', error);
    console.error('Stack trace:', error.stack);
    console.error('Request user:', req.user);
    console.error('Request body:', req.body);
    res.status(500).json({ 
      error: 'Failed to create payment order',
      detail: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// MOCK: Verify payment (simulates Razorpay verification)
router.post('/verify-payment', authRequired, requireEmployee, async (req, res) => {
  try {
    const {
      orderId,
      paymentId
    } = req.body;

    if (!orderId || !paymentId) {
      return res.status(400).json({ error: 'Missing payment details' });
    }

    // MOCK: Generate fake payment IDs
    const mockPaymentId = `mock_payment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const mockSignature = `mock_signature_${Math.random().toString(36).substr(2, 16)}`;

    // Update payment record
    const payment = await Payment.findByIdAndUpdate(
      paymentId,
      {
        razorpayPaymentId: mockPaymentId,
        razorpaySignature: mockSignature,
        status: 'COMPLETED',
        paidAt: new Date(),
        paymentMethod: 'MOCK_PAYMENT'
      },
      { new: true }
    ).populate('requestId');

    if (!payment) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    // Generate temporary hash for certificate access
    const temporaryHash = crypto.randomBytes(32).toString('hex');
    const temporaryHashExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days expiry

    console.log(`Generating temporary hash: ${temporaryHash}`);

    // Update certificate request to mark as paid and add temporary hash
    const updatedRequest = await CertificateRequest.findByIdAndUpdate(
      payment.requestId._id, 
      {
        isPaid: true,
        paidAt: new Date(),
        temporaryHash: temporaryHash,
        temporaryHashExpiry: temporaryHashExpiry
      }, 
      { new: true }
    );

    console.log(`Updated certificate request:`, updatedRequest);

    if (!updatedRequest) {
      throw new Error('Failed to update certificate request with temporary hash');
    }

    res.json({
      success: true,
      message: 'Payment verified successfully (MOCK)',
      payment: {
        id: payment._id,
        amount: payment.amount,
        status: payment.status,
        paidAt: payment.paidAt
      },
      certificateRequest: {
        ...updatedRequest.toObject(),
        temporaryHash: temporaryHash,
        temporaryHashExpiry: temporaryHashExpiry
      }
    });

  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ error: 'Failed to verify payment' });
  }
});

// Get payment status
router.get('/status/:requestId', authRequired, requireEmployee, async (req, res) => {
  try {
    const { requestId } = req.params;

    const payment = await Payment.findOne({
      requestId,
      employeeId: req.user.id
    }).sort({ createdAt: -1 });

    if (!payment) {
      return res.json({ 
        isPaid: false,
        paymentRequired: true
      });
    }

    res.json({
      isPaid: payment.status === 'COMPLETED',
      payment: {
        id: payment._id,
        amount: payment.amount,
        status: payment.status,
        paidAt: payment.paidAt,
        createdAt: payment.createdAt
      }
    });

  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Failed to get payment status' });
  }
});

// Search student details by temporary hash (after payment)
router.get('/search-by-hash/:temporaryHash', authRequired, requireEmployee, async (req, res) => {
  try {
    const { temporaryHash } = req.params;

    console.log(`Searching for hash: ${temporaryHash}, User ID: ${req.user.id}`);

    // Find certificate request by temporary hash
    const certificateRequest = await CertificateRequest.findOne({ temporaryHash });
    
    if (!certificateRequest) {
      console.log(`No certificate request found for hash: ${temporaryHash}`);
      return res.status(404).json({ error: 'Invalid or expired temporary hash' });
    }

    console.log(`Found certificate request:`, certificateRequest._id);

    // Populate the employeeId
    const populatedRequest = await certificateRequest.populate('employeeId', 'name email companyName');
    await populatedRequest.populate('approvedBy', 'name email');

    // Check if hash has expired
    if (new Date() > certificateRequest.temporaryHashExpiry) {
      console.log(`Hash expired for: ${temporaryHash}`);
      return res.status(400).json({ error: 'Temporary hash has expired' });
    }

    // Check if employee owns this request
    if (certificateRequest.employeeId._id.toString() !== req.user.id) {
      console.log(`Unauthorized access: employee ${req.user.id} vs certificate employee ${certificateRequest.employeeId._id}`);
      return res.status(403).json({ error: 'Unauthorized access to this certificate' });
    }

    // Check if payment was made
    if (!certificateRequest.isPaid) {
      console.log(`Payment not made for certificate request: ${certificateRequest._id}`);
      return res.status(400).json({ error: 'Certificate payment pending' });
    }

    console.log(
      `Searching for student for request ${certificateRequest._id}.`,
      {
        rollNumber: certificateRequest.rollNumber,
        firstName: certificateRequest.studentFirstName,
        lastName: certificateRequest.studentLastName,
        yearOfPassOut: certificateRequest.yearOfPassOut
      }
    );

    // Resolve student as robustly as possible
    let student = null;

    // 1) Prefer explicit studentId if present
    if (certificateRequest.studentId) {
      student = await Student.findById(certificateRequest.studentId);
    }

    // 2) Try rollNumber + DOB (newer flow)
    if (!student && certificateRequest.rollNumber && certificateRequest.studentDOB) {
      student = await Student.findOne({
        rollNumber: String(certificateRequest.rollNumber).trim().toUpperCase(),
        dob: certificateRequest.studentDOB
      });
    }

    // 3) Fallback: legacy name + yearOfPassOut search
    if (!student && certificateRequest.studentFirstName && certificateRequest.studentLastName && certificateRequest.yearOfPassOut) {
      student = await Student.findOne({
        firstName: { $regex: certificateRequest.studentFirstName, $options: 'i' },
        lastName: { $regex: certificateRequest.studentLastName, $options: 'i' },
        yearOfPassing: certificateRequest.yearOfPassOut
      });
    }

    if (!student) {
      console.log(
        `Student not found for certificate request ${certificateRequest._id}.`,
        {
          rollNumberTried: certificateRequest.rollNumber,
          dobTried: certificateRequest.studentDOB,
          firstNameTried: certificateRequest.studentFirstName,
          lastNameTried: certificateRequest.studentLastName,
          yearOfPassOutTried: certificateRequest.yearOfPassOut
        }
      );
      return res.status(404).json({ error: 'Student not found in database' });
    }

    console.log(`Found student: ${student._id}`);

    // Sanitize student data for employee: do NOT expose permanent on-chain certificate hash
    const safeStudent = {
      firstName: student.firstName,
      lastName: student.lastName,
      rollNumber: student.rollNumber,
      dob: student.dob,
      branch: student.branch,
      yearOfJoining: student.yearOfJoining,
      yearOfPassing: student.yearOfPassing,
      cgpa: student.cgpa ?? null,
      educationGapYears: student.educationGapYears ?? 0,
      status: student.status
    };

    res.json({
      success: true,
      student: safeStudent,
      certificateRequest: {
        id: certificateRequest._id,
        status: certificateRequest.status,
        studentFirstName: certificateRequest.studentFirstName,
        studentLastName: certificateRequest.studentLastName,
        yearOfPassOut: certificateRequest.yearOfPassOut,
        companyName: certificateRequest.companyName,
        purpose: certificateRequest.purpose,
        temporaryHash: temporaryHash,
        temporaryHashExpiry: certificateRequest.temporaryHashExpiry,
        isPaid: certificateRequest.isPaid,
        paidAt: certificateRequest.paidAt
      }
    });

  } catch (error) {
    console.error('Search by hash error:', error);
    res.status(500).json({ error: error.message || 'Failed to search student details' });
  }
});

// Get all payments for employee
router.get('/my-payments', authRequired, requireEmployee, async (req, res) => {
  try {
    const payments = await Payment.find({ employeeId: req.user.id })
      .populate('requestId')
      .sort({ createdAt: -1 });

    res.json({ payments });

  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ error: 'Failed to get payments' });
  }
});

module.exports = router;
