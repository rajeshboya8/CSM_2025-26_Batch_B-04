# Ganache GUI Setup Guide for Certificate System

## What is Ganache?

**Ganache** is a personal blockchain for Ethereum development. It provides:
- ✅ Visual GUI for blockchain operations
- ✅ Account management & balance tracking
- ✅ Transaction history & block details
- ✅ Real-time event logs
- ✅ Faster than Hardhat node for development
- ✅ Better for debugging smart contracts

---

## Installation

### **Option 1: Ganache Desktop App (Recommended for GUI)**

1. **Download Ganache**
   - Visit: https://www.trufflesuite.com/ganache
   - Download for Windows
   - Install the application

2. **Verify Installation**
   - Open Ganache application
   - You should see the Ganache workspace

### **Option 2: Ganache CLI (Command Line)**

```powershell
# Install globally
npm install -g ganache

# Or install in your project
cd c:\Users\suman\OneDrive\Desktop\project
npm install ganache --save-dev
```

---

## Configuration

### **Step 1: Update Hardhat Configuration**

Update `blockchain/hardhat.config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      viaIR: true
    }
  },
  networks: {
    // Ganache Network Configuration
    ganache: {
      url: "http://127.0.0.1:7545",
      chainId: 5777,
      accounts: [
        // These are Ganache's default accounts
        // Import them from Ganache GUI or use Ganache's mnemonic
      ]
    },
    
    // Keep Hardhat for testing
    hardhat: {
      chainId: 1337
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337
    }
  },
  defaultNetwork: "ganache"  // Use Ganache by default
};
```

### **Step 2: Start Ganache**

**Using Ganache Desktop App:**
1. Open Ganache application
2. Click "Quickstart" to start a new blockchain
3. Note the RPC server URL (usually `http://127.0.0.1:7545`)
4. Chain ID will be `5777`

**Using Ganache CLI:**
```powershell
ganache --host 127.0.0.1 --port 7545 --deterministic
```

### **Step 3: Update Backend Configuration**

Update `backend/src/config.js` to use Ganache RPC:

```javascript
// Blockchain configuration
const contractAddress = process.env.CONTRACT_ADDRESS || "0x..."; // From deployment.json
const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:7545"; // Ganache

module.exports = {
  contractAddress,
  rpcUrl,
  // ... other config
};
```

Update `backend/src/services/blockchainService.js`:

```javascript
const { ethers } = require("ethers");
const { rpcUrl, contractAddress } = require("../config");
const contractAbi = require("../../../frontend/src/registryAbi.json");

// Connect to Ganache
const provider = new ethers.JsonRpcProvider(rpcUrl);
const contract = new ethers.Contract(contractAddress, contractAbi, provider);
```

---

## Ganache GUI Walkthrough

### **Main Dashboard**

```
┌─────────────────────────────────────────┐
│         GANACHE APPLICATION             │
├─────────────────────────────────────────┤
│                                         │
│  Accounts (Top Navigation)              │
│  ├─ Shows 10 pre-funded accounts        │
│  ├─ Each with 100 ETH                   │
│  ├─ Display: Address, Balance, TX Count │
│  └─ Click to see details                │
│                                         │
│  Blocks (Second Tab)                    │
│  ├─ Shows all blocks created            │
│  ├─ Block number, timestamp             │
│  ├─ Transactions in block               │
│  └─ Gas used                            │
│                                         │
│  Transactions (Third Tab)               │
│  ├─ All transactions in chain           │
│  ├─ From, To, Value, Gas                │
│  ├─ Status (Success/Failed)             │
│  └─ Block confirmation                  │
│                                         │
│  Logs (Fourth Tab)                      │
│  ├─ Contract events                     │
│  ├─ Real-time updates                   │
│  └─ Filtered by address                 │
│                                         │
└─────────────────────────────────────────┘
```

### **Key Features**

1. **Accounts Tab**
   - Shows 10 pre-generated accounts
   - Each with 100 ETH for testing
   - Copy address by clicking
   - View transaction history

2. **Blocks Tab**
   - Real-time block creation
   - See block contents
   - View gas usage
   - Check timestamps

3. **Transactions Tab**
   - Every TX is listed
   - Function calls visible
   - Input/output data
   - Gas information

4. **Logs Tab**
   - Smart contract events
   - CertificateIssued events
   - CertificateRevoked events
   - Real-time streaming

---

## Deploying to Ganache

### **Method 1: Using Hardhat (Recommended)**

```powershell
# Terminal 1: Start Ganache
ganache --host 127.0.0.1 --port 7545

# Terminal 2: Deploy contract
cd c:\Users\suman\OneDrive\Desktop\project\blockchain
npx hardhat run scripts/deploy.js --network ganache
```

### **Method 2: Using Truffle**

```powershell
# Install Truffle
npm install -g truffle

# Deploy
truffle migrate --network ganache
```

---

## Using Ganache with Your Backend

### **Step 1: Deploy Contract to Ganache**

```powershell
cd blockchain
npx hardhat run scripts/deploy.js --network ganache
```

**Output:**
```
CertificateRegistry deployed to: 0x1234567890abcdef...
```

### **Step 2: Update Deployment Info**

Update `blockchain/deployment.json`:
```json
{
  "network": "ganache",
  "chainId": 5777,
  "address": "0x1234567890abcdef...",
  "deployedAt": "2026-02-06T...",
  "rpcUrl": "http://127.0.0.1:7545"
}
```

### **Step 3: Set Environment Variables**

Create `.env` in `backend/`:
```
CONTRACT_ADDRESS=0x1234567890abcdef...
RPC_URL=http://127.0.0.1:7545
GANACHE_PRIVATE_KEY=your_private_key_from_ganache
```

### **Step 4: Test Backend**

```powershell
cd backend
npm start
```

Your backend will now connect to Ganache blockchain!

---

## Troubleshooting

### **Connection Refused**

**Error:** `connect ECONNREFUSED 127.0.0.1:7545`

**Solution:**
1. Make sure Ganache is running
2. Check RPC URL in hardhat.config.js
3. Check port 7545 is not blocked

```powershell
# Test connection
curl http://localhost:7545
```

### **Contract Not Found**

**Error:** `0x of CertificateRegistry not found`

**Solution:**
1. Redeploy contract: `npx hardhat run scripts/deploy.js --network ganache`
2. Update CONTRACT_ADDRESS in config
3. Check deployment.json has correct address

### **Nonce Mismatch**

**Error:** `the tx doesn't have the correct nonce`

**Solution:**
1. Restart Ganache
2. Clear node_modules/.cache (if exists)
3. Redeploy contract

### **Out of Gas**

**Error:** `Error: out of gas`

**Solution:**
1. Check data size (studentData JSON)
2. Optimize contract logic
3. Increase gas limit in contract call

---

## Ganache vs Hardhat

| Feature | Ganache | Hardhat |
|---------|---------|---------|
| **GUI** | ✅ Yes | ❌ No (CLI only) |
| **Visual Interface** | ✅ Professional | ❌ N/A |
| **Account Management** | ✅ Easy | ⚠️ CLI based |
| **Block Inspection** | ✅ Visual | ⚠️ CLI logs |
| **Event Logs** | ✅ Real-time | ⚠️ Manual parsing |
| **Startup Time** | ⚠️ Medium | ✅ Fast |
| **Memory Usage** | ⚠️ Higher | ✅ Lower |
| **Forking** | ✅ Yes | ✅ Yes |
| **Snapshots** | ✅ Yes | ❌ No |
| **Setup Complexity** | ⚠️ Moderate | ✅ Simple |

---

## Workflow: Development with Ganache

### **1. Start Ganache**
```powershell
# Terminal 1
ganache --host 127.0.0.1 --port 7545 --deterministic
```

### **2. Deploy Smart Contract**
```powershell
# Terminal 2
cd blockchain
npx hardhat run scripts/deploy.js --network ganache
# Copy the contract address
```

### **3. Start Backend**
```powershell
# Terminal 3
cd backend
npm start
```

### **4. Test Certificate Operations**
```powershell
# Terminal 4: Add student
curl -X POST http://localhost:5000/api/students \
  -H "Authorization: Bearer INSTITUTE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "rollNumber": "R123",
    ...
  }'
```

### **5. Monitor in Ganache GUI**
- Watch transactions appear in real-time
- See gas usage
- View contract events
- Inspect account balances

### **6. Start Frontend**
```powershell
# Terminal 5
cd frontend
npm run dev
```

---

## Tips & Best Practices

### ✅ **Do's**
- Use deterministic mode: `ganache --deterministic`
- Keep Ganache running while developing
- Export accounts to MetaMask for testing
- Take snapshots before major tests
- Monitor gas usage for optimization

### ❌ **Don'ts**
- Don't close Ganache without saving snapshots
- Don't use random mnemonics (use deterministic)
- Don't ignore gas warnings
- Don't hardcode private keys
- Don't skip environment variables

### 🔍 **Debugging**
```powershell
# See detailed logs
ganache --host 127.0.0.1 --port 7545 --verbose

# Use specific mnemonic for consistency
ganache --host 127.0.0.1 --port 7545 \
  --mnemonic "your mnemonic here" \
  --deterministic
```

---

## Next Steps

After setting up Ganache:

1. ✅ Deploy CertificateRegistry contract
2. ✅ Update backend RPC configuration
3. ✅ Test certificate issuance
4. ✅ Monitor transactions in Ganache GUI
5. ✅ Verify temporary hash generation
6. ✅ Test admin approval workflow
7. ⏳ Deploy to Sepolia testnet
8. ⏳ Deploy to Ethereum mainnet (production)

---

## Commands Quick Reference

```powershell
# Install Ganache CLI
npm install -g ganache

# Start Ganache
ganache --host 127.0.0.1 --port 7545

# Deploy to Ganache
npx hardhat run scripts/deploy.js --network ganache

# Test contract on Ganache
npx hardhat test --network ganache

# Verify contract on Ganache
npx hardhat verify CONTRACT_ADDRESS --network ganache
```

You now have a professional blockchain development environment! 🚀
