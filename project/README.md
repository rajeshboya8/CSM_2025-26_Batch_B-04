## SRIT Certificate Verification System (Blockchain-Based)

Blockchain-based certificate issuance and paid verification for SRIT using:

- **Frontend**: React + Vite + MetaMask (ethers.js)
- **Blockchain**: Ethereum (Hardhat + local node/Ganache)
- **Smart Contracts**: Solidity `CertificateRegistry`
- **Backend**: Node.js + Express + MongoDB + JWT + Razorpay

### 1. Prerequisites

- Node.js 18+
- MongoDB running locally (or Atlas URI)
- MetaMask browser extension
- Local Ethereum node:
  - Hardhat node (`npx hardhat node`) or
  - Ganache on `http://127.0.0.1:8545`

### 2. Install Dependencies

```bash
npm install        # installs workspace dependencies only (no node_modules yet)

cd blockchain && npm install
cd ../backend && npm install
cd ../frontend && npm install
```

### 3. Run Local Blockchain and Deploy Contract

From `blockchain`:

```bash
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed `CertificateRegistry` address from the console.

### 4. Configure Environment

Create `.env` files.

**Backend (`backend/.env`):**

```bash
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/srit_certificates
JWT_SECRET=change-me
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
CERTIFICATE_REGISTRY_ADDRESS=0x...   # from deploy step
INSTITUTE_PRIVATE_KEY=0x...          # private key that deployed the contract
INSTITUTE_WALLET_ADDRESS=0x...       # same address

RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

**Frontend (`frontend/.env`):**

```bash
VITE_REGISTRY_ADDRESS=0x...  # same contract address
```

### 5. Run Backend

From `backend`:

```bash
npm run dev
```

API base: `http://localhost:4000/api`

### 6. Run Frontend

From `frontend`:

```bash
npm run dev
```

Open the printed Vite URL (default `http://localhost:5173`).

### 7. Flows

- **Institute (MetaMask)**
  - Go to landing page → `Institute Login (MetaMask)` → connects wallet.
  - Fill issuance form, on submit:
    - Frontend generates a keccak256 hash of student data.
    - Calls `issueCertificate` on `CertificateRegistry`.
    - Shows resulting HASH CODE for manual sharing with employers.

- **Employee**
  - Register/login via `/api/auth/employee/*` (UI contains login).
  - On dashboard:
    - **Search & Verify**: enter HASH CODE.
      - Backend checks `verifyCertificate` on-chain.
      - If not found → error.
      - If found:
        - If already paid → access granted.
        - If not → creates Razorpay order; after successful payment, grants permanent access.
    - **Previously Verified Students**: lists paid hashes from `EmployeeCertificateAccess`.

### 8. Notes

- Razorpay integration is wired for typical order creation + signature verification, but you must use real test keys and frontside Razorpay checkout integration.
- Certificates themselves (name, department, etc.) are not stored in MongoDB—only on-chain hash + metadata; off-chain models track employees, payments, and per-employee certificate access.

