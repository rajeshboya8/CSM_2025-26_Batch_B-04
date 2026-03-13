require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const app = express();
const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/projectdb";

console.log(`[1] Configuring Express app...`);
app.use(express.json());
app.get("/", (req, res) => {
  res.json({ message: "SRIT Certificate Verification API" });
});
console.log(`[2] Express app configured`);

console.log(`[3] Connecting to MongoDB...`);
mongoose
  .connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
  .then(() => {
    console.log(`[4] MongoDB connected successfully`);
    
    console.log(`[5] Starting HTTP server on port ${port}...`);
    const server = app.listen(port, () => {
      console.log(`[6] HTTP server is listening on port ${port}`);
      console.log(`[7] Server object:`, server.listening ? "✓ listening" : "✗ not listening");
    });

    console.log(`[8] Setting up event handlers...`);
    server.on("error", (err) => {
      console.error(`[!] Server error:`, err);
    });

    server.on("connection", (socket) => {
      console.log(`[9] New connection from ${socket.remoteAddress}`);
    });

    console.log(`[10] Server setup complete. Waiting for requests...`);

    // Prevent Node.js from exiting
    setInterval(() => {
      // do nothing, just keep process alive
    }, 1000);
  })
  .catch((err) => {
    console.error(`[ERROR] MongoDB connection failed:`, err.message);
    process.exit(1);
  });

// More error handlers
process.on("uncaughtException", (err) => {
  console.error(`[FATAL] Uncaught Exception:`, err);
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  console.error(`[FATAL] Unhandled Rejection:`, err);
  process.exit(1);
});

console.log(`[0] Backend script loaded. Process ID: ${process.pid}`);
