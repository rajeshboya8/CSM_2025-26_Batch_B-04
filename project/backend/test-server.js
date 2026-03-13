const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.json({ message: 'Server is working!' });
});

const server = app.listen(4000, '127.0.0.1', () => {
  console.log('✓ Server is listening on http://127.0.0.1:4000');
  console.log('✓ Process ID:', process.pid);
  console.log('✓ Time:', new Date().toISOString());
});

// Keep the process alive
process.on('SIGINT', () => {
  console.log('\nServer shutting down');
  process.exit(0);
});
