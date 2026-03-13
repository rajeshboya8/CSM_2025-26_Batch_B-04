const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { jwtSecret, mongoUri } = require('../config');

const Employee = require('../models/Employee');
const Institute = require('../models/Institute');

const router = express.Router();

// Create a test token for an employee or institute by email (development helper)
router.post('/create-test-token', async (req, res) => {
  try {
    const { email, role } = req.body;
    if (!email) return res.status(400).json({ error: 'email is required' });

    await mongoose.connect(mongoUri);

    if (role === 'institute') {
      const inst = await Institute.findOne({ email: email.toLowerCase() });
      if (!inst) return res.status(404).json({ error: 'Institute not found' });
      const token = jwt.sign({ sub: inst._id, id: inst._id, email: inst.email, role: 'institute', instituteRole: inst.role }, jwtSecret, { expiresIn: '7d' });
      return res.json({ token });
    }

    const emp = await Employee.findOne({ email: email.toLowerCase() });
    if (!emp) return res.status(404).json({ error: 'Employee not found' });
    const token = jwt.sign({ sub: emp._id, id: emp._id, email: emp.email, name: emp.name, companyName: emp.companyName || '', role: 'employee' }, jwtSecret, { expiresIn: '7d' });
    return res.json({ token });
  } catch (err) {
    console.error('Create test token error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
