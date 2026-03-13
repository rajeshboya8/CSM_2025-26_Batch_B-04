require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const app = express();
const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/projectdb";

console.log(`[INFO] Starting backend...`);
console.log(`[INFO] Port: ${port}`);
console.log(`[INFO] MongoDB URI: ${mongoUri}`);

app.get("/", (req, res) => {
  res.json({ message: "SRIT Certificate Verification API" });
});

app.use(express.json());

// Error handlers
process.on("uncaughtException", (err) => {
  console.error("[✗] Uncaught Exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("[✗] Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("[✓] Connected to MongoDB");
    
    const server = app.listen(port, "0.0.0.0", () => {
      console.log(`[✓] Backend listening on http://localhost:${port}`);
    });

    server.on("error", (err) => {
      console.error("[✗] Server error:", err);
    });

    // Keep process alive indefinitely
    process.stdin.resume();
  })
  .catch((err) => {
    console.error("[✗] Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });
