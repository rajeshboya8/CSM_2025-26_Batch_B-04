# ✅ SRIT Certificate Verification System - COMPLETE SETUP

## 🎉 ALL FEATURES IMPLEMENTED & INSTALLED

### ✅ What's Been Completed

1. **Blockchain Layer**
   - ✅ Smart contract with revocation support
   - ✅ Deployment scripts updated

2. **Backend (Node.js + Express + MongoDB)**
   - ✅ All dependencies installed (including nodemailer, multer)
   - ✅ Institute authentication (email/password + roles)
   - ✅ Employee registration with email verification
   - ✅ Student management APIs
   - ✅ Certificate upload system
   - ✅ Payment & verification APIs
   - ✅ Analytics & audit log APIs

3. **Frontend (React + Vite)**
   - ✅ All dependencies installed
   - ✅ Institute login page
   - ✅ Institute sidebar navigation
   - ✅ Dashboard with statistics
   - ✅ Hierarchical student view
   - ✅ Add student form with certificate upload
   - ✅ Analytics dashboard
   - ✅ Audit log page
   - ✅ Employee registration page
   - ✅ Email verification page
   - ✅ Employee sidebar navigation
   - ✅ Employee dashboard (verification & payment)
   - ✅ Previously verified students page
   - ✅ Download reports page

---

## 🚀 HOW TO RUN

### Step 1: Start MongoDB
Make sure MongoDB is running on `mongodb://127.0.0.1:27017`

### Step 2: Start Blockchain Node
```bash
cd blockchain
npx hardhat node
```
Keep this terminal open.

### Step 3: Deploy Contract (in new terminal)
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```
Copy the contract address (e.g., `0x5FbDB2315678afecb367f032d93F642f64180aa3`)

### Step 4: Configure Environment Files

**Backend (`backend/.env`):**
```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/srit_certificates
JWT_SECRET=dev-secret-change-me-in-production
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
CERTIFICATE_REGISTRY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
INSTITUTE_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
INSTITUTE_WALLET_ADDRESS=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

RAZORPAY_KEY_ID=rzp_test_placeholder
RAZORPAY_KEY_SECRET=rzp_test_secret_placeholder

EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@srit.edu
APP_URL=http://localhost:5173
```

**Frontend (`frontend/.env`):**
```env
VITE_REGISTRY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Step 5: Start Backend
```bash
cd backend
npm run dev
```
Backend runs on `http://localhost:4000`

### Step 6: Start Frontend
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

---

## 📝 FIRST-TIME SETUP

### 1. Register First Institute Admin

Open a new terminal and run:
```bash
curl -X POST http://localhost:4000/api/institute/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@srit.edu\",\"password\":\"admin123\",\"name\":\"SRIT Admin\",\"role\":\"admin\"}"
```

Or use Postman/Thunder Client:
- URL: `POST http://localhost:4000/api/institute/register`
- Body:
```json
{
  "email": "admin@srit.edu",
  "password": "admin123",
  "name": "SRIT Admin",
  "role": "admin"
}
```

### 2. Access the Application

1. Open browser: `http://localhost:5173`
2. Click **"Institute Login"**
3. Login with: `admin@srit.edu` / `admin123`
4. Start adding students and issuing certificates!

---

## 🎯 FEATURE GUIDE

### Institute Features

1. **Dashboard** (`/institute/dashboard`)
   - View statistics (total students, certificates, revenue)
   - Branch-wise and year-wise distribution

2. **Total Students** (`/institute/students`)
   - Hierarchical view: Year → Branch → Students
   - View student details and certificates
   - Search and filter

3. **Add New Student** (`/institute/add-student`)
   - Add student details
   - Upload multiple certificates (semester, final, backlog)
   - Automatic hash generation and blockchain issuance

4. **Analytics** (`/institute/analytics`)
   - Comprehensive statistics
   - Branch-wise, year-wise data
   - Monthly verification trends

5. **Audit Log** (`/institute/audit-log`)
   - Track all employee certificate access
   - View access timeline

### Employee Features

1. **New Student Verification** (`/employee/dashboard`)
   - Search by certificate hash
   - Pay via Razorpay (if not already paid)
   - View certificate details

2. **Previously Verified** (`/employee/verified`)
   - List all verified students
   - Unlimited access without re-payment

3. **Download Reports** (`/employee/reports`)
   - Download verification reports as text files
   - Contains all certificate and verification details

---

## 🔐 USER FLOWS

### Institute Flow
1. Register/Login → Dashboard
2. Add Student → Upload Certificates
3. View Students → Hierarchical Navigation
4. Revoke Certificate (Admin only)
5. View Analytics & Audit Logs

### Employee Flow
1. Register → Email Verification
2. Login → Search Certificate Hash
3. Pay (if required) → View Certificate
4. Access Previously Verified Students
5. Download Verification Reports

---

## 📦 INSTALLED PACKAGES

### Backend
- express, mongoose, cors
- jsonwebtoken, bcryptjs
- ethers (blockchain)
- razorpay (payments)
- nodemailer (email verification)
- multer (file uploads)
- dotenv

### Frontend
- react, react-router-dom
- All UI components and pages
- Razorpay integration

---

## ⚠️ IMPORTANT NOTES

1. **Email Service**: Configure SMTP in `backend/.env` for email verification to work
2. **Razorpay**: Add your test keys in `backend/.env` for payment to work
3. **MongoDB**: Must be running before starting backend
4. **Blockchain Node**: Must be running before deploying contract

---

## 🎉 YOU'RE ALL SET!

Everything is installed and ready to use. Just follow the steps above to start the application!

**Your application URL:** `http://localhost:5173`

---

**Last Updated:** January 2025
**Status:** ✅ COMPLETE - All features implemented and installed
