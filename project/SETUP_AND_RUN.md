# SRIT Certificate Verification System - Setup & Run Guide

A blockchain-based certificate issuance and verification platform for SRIT using Ethereum smart contracts, React frontend, and Node.js backend.

## 🏗️ Tech Stack

- **Frontend**: React + Vite + MetaMask (ethers.js)
- **Backend**: Node.js + Express + MongoDB
- **Blockchain**: Ethereum (Ganache + Hardhat)
- **Smart Contracts**: Solidity (CertificateRegistry)
- **Database**: MongoDB
- **Payments**: Razorpay (mock)

---

## 📋 Prerequisites

Before starting, ensure you have installed:

- **Node.js 18+** → [Download](https://nodejs.org/)
- **Ganache GUI** → [Download](https://www.trufflesuite.com/ganache)
- **MongoDB** (local or Atlas URI) → [Download](https://www.mongodb.com/try/download/community)
- **MetaMask Browser Extension** → [Chrome](https://chrome.google.com/webstore) / [Firefox](https://addons.mozilla.org/firefox/)

### Verify installations:
```bash
node --version   # Should be v18+
npm --version    # Should be 8+
mongod --version # Should exist
```

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies
```bash
npm install

cd blockchain && npm install
cd ../backend && npm install
cd ../frontend && npm install
cd ..
```

### Step 2: Start Ganache
1. **Open Ganache GUI**
2. Click **"Quickstart"** (or create workspace)
3. Go to **"Accounts & Keys"** tab
4. Copy the **mnemonic** displayed
5. Keep Ganache running on `http://127.0.0.1:7545`

### Step 3: Deploy Smart Contract
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network ganache
```

**Output will show:**
```
✅ CONTRACT DEPLOYED SUCCESSFULLY!
📍 Contract Address: 0xB8Eed2E948348E06D7A9d7471ceC03Fab19860A8
```

Copy the **contract address**.

### Step 4: Configure Environment Files

**Backend** (`backend/.env`):
```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/projectdb
JWT_SECRET=dev_secret_key

GANACHE_RPC_URL=http://127.0.0.1:7545
GANACHE_CHAIN_ID=1337
GANACHE_PRIVATE_KEY=<from-ganache-accounts>
BLOCKCHAIN_RPC_URL=http://127.0.0.1:7545
BLOCKCHAIN_PRIVATE_KEY=<from-ganache-accounts>

CERTIFICATE_REGISTRY_ADDRESS=0xB8Eed2E948348E06D7A9d7471ceC03Fab19860A8
INSTITUTE_WALLET_ADDRESS=<your-ganache-account>

RAZORPAY_KEY_ID=rzp_test_placeholder
RAZORPAY_KEY_SECRET=rzp_test_secret_placeholder
```

**Frontend** (`frontend/.env`):
```env
VITE_BACKEND_URL=http://localhost:4000
VITE_CONTRACT_ADDRESS=0xB8Eed2E948348E06D7A9d7471ceC03Fab19860A8
```

### Step 5: Get Ganache Account Details
In Ganache GUI:
1. Go to **Accounts & Keys**
2. Find an account with funds
3. Click **🔑 Show Key** to get private key
4. Copy the **address** and **private key**
5. Update `.env` files with these values

### Step 6: Start All Services

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Waits for output: `✅ Server running on http://localhost:4000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Waits for output: `VITE v... ready in ... ms`

### Step 7: Access the Application

Open browser: **`http://localhost:5173`**

---

## 📖 Detailed Setup Instructions

### 1. Setting Up Ganache

#### First Time Setup:
1. Download and install Ganache GUI
2. Open Ganache
3. Click **"Quickstart"** button
4. Ganache starts with default accounts (100 ETH each)

#### Configure Custom Mnemonic:
1. Click **⚙️ Settings** (top right)
2. Go to **"Accounts & Keys"** tab
3. Enable **"Autogenerate HD Mnemonic"** or provide custom one
4. Set **"Total Accounts"** to 10
5. Set **"Account Default Balance"** to 100 ETH
6. Click **"Save and Restart"**

### 2. Install Project Dependencies

```bash
# Install root workspace dependencies
npm install

# Install blockchain dependencies
cd blockchain
npm install
cd ..

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Deploy Smart Contract

Make sure Ganache is running, then:

```bash
cd blockchain
npx hardhat run scripts/deploy.js --network ganache
```

This will:
- Compile the contract
- Deploy to Ganache
- Save contract address to `deployment.json`
- Display contract address

**Example output:**
```
✅ CONTRACT DEPLOYED SUCCESSFULLY!
==================================================
📍 Contract Address: 0xB8Eed2E948348E06D7A9d7471ceC03Fab19860A8
👤 Owner: 0x41535aAA82e80f7837e7d3d3913db547A246d592
⛓️  Network: Ganache (localhost:7545)
```

### 4. Configure Backend Environment

Create `backend/.env`:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Database
MONGO_URI=mongodb://127.0.0.1:27017/projectdb

# JWT
JWT_SECRET=dev_secret_key_change_in_production

# Ganache Configuration
GANACHE_RPC_URL=http://127.0.0.1:7545
GANACHE_CHAIN_ID=1337
GANACHE_PRIVATE_KEY=0x<64-char-hex-from-ganache>

# Blockchain (Legacy names)
BLOCKCHAIN_RPC_URL=http://127.0.0.1:7545
BLOCKCHAIN_PRIVATE_KEY=0x<64-char-hex-from-ganache>

# Smart Contract
CERTIFICATE_REGISTRY_ADDRESS=0xB8Eed2E948348E06D7A9d7471ceC03Fab19860A8
INSTITUTE_WALLET_ADDRESS=0x<ganache-account-address>

# Razorpay (Mock)
RAZORPAY_KEY_ID=rzp_test_placeholder
RAZORPAY_KEY_SECRET=rzp_test_secret_placeholder

# Email (Optional)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@srit.edu

# Application
APP_URL=http://localhost:5173
```

### 5. Configure Frontend Environment

Create `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:4000
VITE_CONTRACT_ADDRESS=0xB8Eed2E948348E06D7A9d7471ceC03Fab19860A8
```

---

## ▶️ Running the System

### Option A: Automated (All in One)
```bash
./start-all.ps1
```

### Option B: Manual (Recommended for Development)

**Terminal 1 - Start Ganache:**
- Open Ganache GUI
- Start or create a workspace
- Ensure running on port 7545

**Terminal 2 - Deploy Contract:**
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network ganache
```

**Terminal 3 - Start Backend:**
```bash
cd backend
npm run dev
```

Expected output:
```
✅ Blockchain service initialized
Contract Address: 0xB8Eed2E948348E06D7A9d7471ceC03Fab19860A8
Wallet Address: 0x41535aAA82e80f7837e7d3d3913db547A246d592
🚀 Server running on http://localhost:4000/api
```

**Terminal 4 - Start Frontend:**
```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v4.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

---

## 🌐 Accessing the Application

1. Open browser: **`http://localhost:5173`**
2. Connect MetaMask:
   - Add custom network: `http://127.0.0.1:7545` (Ganache)
   - Network ID: `1337`
   - Import private key from Ganache
3. Select your role:
   - **Institute**: Manage students & issue certificates
   - **Employee**: Search & verify certificates

---

## 📝 User Flows

### Institute Flow:
1. Login with MetaMask
2. Add Student → Fill form → Upload certificate
3. Issue Certificate → Transaction on blockchain
4. View Analytics & Audit Logs

### Employee Flow:
1. Register → Email verification
2. Login → Enter student hash code
3. Verify Certificate → Pay (mock payment)
4. View certificate details

---

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/institute/login` - Institute MetaMask login
- `POST /api/auth/employee/register` - Employee registration
- `POST /api/auth/employee/login` - Employee login
- `POST /api/auth/verify-email` - Email verification

### Students
- `POST /api/students` - Add student
- `GET /api/students` - List students
- `GET /api/students/:id` - Get student details

### Certificates
- `POST /api/certificates/issue` - Issue certificate (blockchain)
- `GET /api/certificates/verify` - Verify certificate
- `POST /api/certificates/search` - Search by hash

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard stats
- `GET /api/analytics/reports` - Download reports

### Audit
- `GET /api/audit-logs` - View audit logs

---

## 🐛 Troubleshooting

### Issue: "insufficient funds for gas"
**Solution:**
1. Check Ganache account has funds (100 ETH)
2. Update `.env` with correct private key from Ganache
3. Restart backend service

### Issue: "Contract address not found"
**Solution:**
1. Run `npx hardhat run scripts/deploy.js --network ganache`
2. Copy contract address to `.env`
3. Restart backend

### Issue: "Cannot connect to MongoDB"
**Solution:**
1. Start MongoDB: `mongod` (or use MongoDB Atlas)
2. Update `MONGO_URI` in `.env`
3. Restart backend

### Issue: "MetaMask network mismatch"
**Solution:**
1. Add custom network in MetaMask:
   - RPC: `http://127.0.0.1:7545`
   - Chain ID: `1337`
   - Currency: ETH
2. Switch to this network
3. Import account from Ganache

### Issue: "CORS error"
**Solution:**
1. Ensure backend is running on port 4000
2. Check `VITE_BACKEND_URL` in frontend `.env`
3. Clear browser cache and restart

### Issue: "Contract call failed"
**Solution:**
1. Verify contract deployed: `cd blockchain && npx hardhat run scripts/deploy.js --network ganache`
2. Check contract address in `.env` matches deployment
3. Ensure Ganache still running
4. Restart backend

---

## 📚 Project Structure

```
project/
├── blockchain/                 # Smart contracts
│   ├── contracts/
│   │   └── CertificateRegistry.sol
│   ├── scripts/
│   │   └── deploy.js
│   ├── hardhat.config.js
│   └── deployment.json
├── backend/                    # Node.js API
│   ├── src/
│   │   ├── config.js
│   │   ├── index.js
│   │   ├── routes/
│   │   ├── models/
│   │   └── services/
│   ├── .env
│   └── package.json
├── frontend/                   # React app
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   └── pages/
│   ├── .env
│   └── package.json
└── README.md
```

---

## 🔐 Security Notes

⚠️ **For Development Only**

- ❌ Never commit `.env` files
- ❌ Never use hardcoded private keys in production
- ❌ Change `JWT_SECRET` in production
- ✅ Use environment variables
- ✅ Use secure wallet management
- ✅ Enable HTTPS in production

---

## 📞 Support

For issues or questions:
1. Check Troubleshooting section above
2. Verify all services are running
3. Check console logs for detailed errors
4. Ensure ports 4000, 5173, 7545 are available

---

## ✅ Verification Checklist

- [ ] Node.js 18+ installed
- [ ] Ganache GUI running on port 7545
- [ ] MongoDB running
- [ ] Smart contract deployed
- [ ] `.env` files configured
- [ ] All npm dependencies installed
- [ ] Backend running on port 4000
- [ ] Frontend running on port 5173
- [ ] MetaMask connected to Ganache network
- [ ] Can see "Blockchain service initialized" in backend logs

---

## 🎯 Next Steps

1. ✅ Follow all steps above
2. ✅ Access frontend at `http://localhost:5173`
3. ✅ Create test data
4. ✅ Test Institute → Add Student → Issue Certificate flow
5. ✅ Test Employee → Search Certificate → Verify flow

Happy verifying! 🚀
