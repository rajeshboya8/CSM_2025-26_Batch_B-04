const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Employee = require("../models/Employee");
const { jwtSecret } = require("../config");
const { sendVerificationEmail } = require("../services/emailService");

const router = express.Router();

// Employee registration
router.post("/employee/register", async (req, res) => {
  try {
    const { name, email, password, companyName } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    // Check if employee already exists
    const existingEmployee = await Employee.findOne({ email: email.toLowerCase() });
    if (existingEmployee) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create employee
    const employee = new Employee({
      name,
      email: email.toLowerCase(),
      passwordHash,
      companyName,
      emailVerified: false,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: verificationExpires
    });

    await employee.save();

    // Try to send verification email
    try {
      await sendVerificationEmail(email, verificationToken, name);
      res.status(201).json({
        message: "Registration successful. Please check your email to verify your account.",
        id: employee._id
      });
    } catch (emailError) {
      console.error("Email service error:", emailError);
      // Return verification link in response if email fails
      const verificationLink = `${process.env.APP_URL || 'http://localhost:5173'}/employee/verify-email?token=${verificationToken}`;
      res.status(201).json({
        message: "Registration successful. Email service not configured. Use the verification link below.",
        id: employee._id,
        verificationLink,
        verificationToken
      });
    }
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Verify email
router.get("/employee/verify-email", async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ error: "Verification token is required" });
    }

    const employee = await Employee.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() }
    });

    if (!employee) {
      return res.status(400).json({ error: "Invalid or expired verification token" });
    }

    employee.emailVerified = true;
    employee.emailVerificationToken = undefined;
    employee.emailVerificationExpires = undefined;
    await employee.save();

    res.json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    console.error("Email verification error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Employee login
router.post("/employee/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find employee
    const employee = await Employee.findOne({ email: email.toLowerCase() });
    if (!employee) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Check if email is verified
    if (!employee.emailVerified) {
      return res.status(403).json({ 
        error: "Please verify your email before logging in",
        emailVerified: false
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, employee.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Generate JWT token with full employee data
    const token = jwt.sign(
      { 
        sub: employee._id,
        id: employee._id,
        email: employee.email,
        name: employee.name,
        companyName: employee.companyName || '',
        role: "employee"
      },
      jwtSecret,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        companyName: employee.companyName
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
