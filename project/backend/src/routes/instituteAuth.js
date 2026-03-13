const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Institute = require("../models/Institute");
const { jwtSecret } = require("../config");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

// Register Institute Admin (first time setup)
router.post("/register", async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    const existing = await Institute.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "Institute already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const institute = new Institute({
      email,
      passwordHash,
      name,
      role: role || "admin"
    });

    await institute.save();

    const token = jwt.sign(
      { sub: institute._id, role: "institute", instituteRole: institute.role },
      jwtSecret,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Institute registered successfully",
      token,
      institute: {
        id: institute._id,
        email: institute.email,
        name: institute.name,
        role: institute.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Institute Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const institute = await Institute.findOne({ email });
    if (!institute || !institute.isActive) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isValid = await institute.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { sub: institute._id, role: "institute", instituteRole: institute.role },
      jwtSecret,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      institute: {
        id: institute._id,
        email: institute.email,
        name: institute.name,
        role: institute.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get current institute profile
router.get("/me", authRequired, async (req, res) => {
  try {
    if (req.user.role !== "institute") {
      return res.status(403).json({ error: "Access denied" });
    }

    const institute = await Institute.findById(req.user.sub);
    if (!institute) {
      return res.status(404).json({ error: "Institute not found" });
    }

    res.json({
      id: institute._id,
      email: institute.email,
      name: institute.name,
      role: institute.role,
      walletAddress: institute.walletAddress
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
