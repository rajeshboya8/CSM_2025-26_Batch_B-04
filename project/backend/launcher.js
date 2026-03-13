#!/usr/bin/env node
const { spawn } = require("child_process");
const path = require("path");

console.log("[LAUNCHER] Starting SRIT Backend Server...");

// Start the backend
const backend = spawn("node", [path.join(__dirname, "src/index.js")], {
  cwd: __dirname,
  stdio: "inherit",
  detached: false
});

backend.on("exit", (code) => {
  console.log(`[LAUNCHER] Backend exited with code ${code}`);
  if (code !== 0) {
    console.log("[LAUNCHER] Restarting in 5 seconds...");
    setTimeout(() => {
      process.exit(0);
    }, 5000);
  }
});

backend.on("error", (err) => {
  console.error("[LAUNCHER] Error starting backend:", err);
  process.exit(1);
});

// Handle signals
process.on("SIGINT", () => {
  console.log("[LAUNCHER] SIGINT received");
  backend.kill("SIGINT");
});

process.on("SIGTERM", () => {
  console.log("[LAUNCHER] SIGTERM received");
  backend.kill("SIGTERM");
});
