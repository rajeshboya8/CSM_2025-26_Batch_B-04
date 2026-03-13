const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.json({ message: "Server is working!" });
});

const server = app.listen(4000, "localhost", () => {
  console.log("Server is listening on port 4000");
  console.log("Try accessing http://localhost:4000");
  
  // Absolutely prevent exit
  process.stdin.setRawMode(true);
  process.stdin.on('data', () => {
    if (process.stdin.isTTY) process.stdin.pause();
  });
});

server.on("error", (err) => {
  console.error("Server error:", err);
});

// Prevent Node from exiting
process.on("SIGTERM", () => {
  console.log("Keeping server alive...");
});
