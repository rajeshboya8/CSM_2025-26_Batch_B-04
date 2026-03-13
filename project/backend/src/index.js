require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const { port, mongoUri } = require("./config");

const authRoutes = require("./routes/auth");
const instituteAuthRoutes = require("./routes/instituteAuth");
const verificationRoutes = require("./routes/verification");
const studentRoutes = require("./routes/students");
const certificateRoutes = require("./routes/certificates");
const certificateRequestRoutes = require("./routes/certificateRequests");
const analyticsRoutes = require("./routes/analytics");
const paymentRoutes = require('./routes/payment');
const adminCertificateRequestRoutes = require("./routes/admin-certificate-requests");
const debugRoutes = require("./routes/debug");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.json({ message: "SRIT Certificate Verification API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/institute", instituteAuthRoutes);
app.use("/api/verification", verificationRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/certificate-requests", certificateRequestRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin/certificate-requests', adminCertificateRequestRoutes);
app.use('/api/debug', debugRoutes);

process.on("uncaughtException", (err) => {
  console.error("ERROR:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("ERROR:", reason);
});

mongoose.set("strictQuery", false);

const mongoOptions = {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
};

mongoose
  .connect(mongoUri, mongoOptions)
  .then(async () => {
    console.log("Connected to MongoDB");
    
    // Clean up old database indexes
    try {
      const db = mongoose.connection.db;
      const paymentsCollection = db.collection('payments');
      
      // List all indexes
      const indexList = await paymentsCollection.listIndexes().toArray();
      const oldIndexName = indexList.find(idx => idx.name === 'employee_1_certificateHash_1');
      
      if (oldIndexName) {
        await paymentsCollection.dropIndex('employee_1_certificateHash_1');
        console.log('✅ Dropped old Payment index: employee_1_certificateHash_1');
      }
    } catch (err) {
      console.log('ℹ️  No old index to drop:', err.message);
    }
    
    const server = app.listen(port, () => {
      console.log(`Backend listening on http://localhost:${port}`);
    });

    server.on("error", (err) => {
      console.error("Server error:", err);
    });

    // Keep alive
    setInterval(() => {}, 10000);
    if (process.stdin.isTTY) {
      process.stdin.setRawMode(true);
      process.stdin.resume();
    }
  })
  .catch((err) => {
    console.error("MongoDB error:", err.message);
    setTimeout(() => {
      mongoose.connect(mongoUri, mongoOptions).then(() => {
        console.log("Reconnected to MongoDB");
        const server = app.listen(port, () => {
          console.log(`Backend listening on http://localhost:${port}`);
        });
        setInterval(() => {}, 10000);
      });
    }, 5000);
  });