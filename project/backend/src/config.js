require("dotenv").config();

module.exports = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/srit_certificates",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || "",
  blockchain: {
    rpcUrl: process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:8545",
    contractAddress: process.env.CERTIFICATE_REGISTRY_ADDRESS || "",
    instituteAddress: process.env.INSTITUTE_WALLET_ADDRESS || ""
  },
  email: {
    service: process.env.EMAIL_SERVICE || "gmail",
    user: process.env.EMAIL_USER || "",
    password: process.env.EMAIL_PASSWORD || "",
    from: process.env.EMAIL_FROM || "noreply@srit.edu"
  },
  appUrl: process.env.APP_URL || "http://localhost:5173"
};

