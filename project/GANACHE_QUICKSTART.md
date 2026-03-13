# Quick Start Guide - Ganache

## One-Click Start (PowerShell)

```powershell
# Run from project root
.\start-ganache.ps1
```

Or run the batch file (for Command Prompt):
```cmd
start-ganache.bat
```

---

## Manual Start

### **Step 1: Install Ganache (First Time Only)**
```powershell
npm install -g ganache
```

### **Step 2: Start Ganache**
```powershell
ganache --host 127.0.0.1 --port 7545 --deterministic
```

### **Step 3: In Another Terminal - Deploy Contract**
```powershell
cd blockchain
npx hardhat run scripts/deploy.js --network ganache
```

### **Step 4: Copy Contract Address**
```
Output: CertificateRegistry deployed to: 0x1234567890abcdef...
```

Update `blockchain/deployment.json`:
```json
{
  "network": "ganache",
  "address": "0x1234567890abcdef...",
  "rpcUrl": "http://127.0.0.1:7545",
  "chainId": 5777
}
```

### **Step 5: Start Backend**
```powershell
cd backend
npm start
```

### **Step 6: Start Frontend (Optional)**
```powershell
cd frontend
npm run dev
```

---

## Download Ganache Desktop App (Visual Interface)

For a professional GUI:
1. Download: https://www.trufflesuite.com/ganache
2. Install & Run
3. Click "Quickstart" to start blockchain
4. View accounts, blocks, transactions in real-time

---

## Quick Commands

```powershell
# Show help
ganache --help

# Start with verbose logging
ganache --host 127.0.0.1 --port 7545 --deterministic --verbose

# Start with custom mnemonic
ganache --host 127.0.0.1 --port 7545 --mnemonic "your mnemonic here"

# Start and save snapshots
ganache --host 127.0.0.1 --port 7545 --deterministic --db ./ganache_db
```

---

## Test Connection

```powershell
# Check if Ganache is running
curl http://localhost:7545

# Or use Node.js
node -e "
const axios = require('axios');
axios.post('http://localhost:7545', {
  jsonrpc: '2.0',
  method: 'net_version',
  params: [],
  id: 1,
}).then(res => console.log('Connected:', res.data))
  .catch(e => console.log('Failed:', e.message));
"
```

---

## Ganache Accounts

By default, Ganache creates 10 pre-funded accounts with 100 ETH each:

```
Account 0: 0x90F8bf6A479f320ead074411a4B0e7944Ea8c9C1
Account 1: 0xFFcf8FDEE72ac11b5c542428B7a3529B45a98634
Account 2: 0x22d491Bde2303f2f43325b2FE490F2cfB4Eda6a2
Account 3: 0xE11BA2b4D45Eead5B0F01C0Cb87f6256Cd11f142
Account 4: 0xD03906B63712b5313D406674c8fb1314835f0ff1
Account 5: 0x95cED938F7991cd0dFcb48F0a53a412409497DB9
Account 6: 0x3E5e9111Ae8eB78Fe1CC3bb8915d5D461F3EF9A9
Account 7: 0x28a8746e75304c0780E011BEd21C72400ECLF1F3
Account 8: 0xAC0974BEac67B06cA6dA7B692F481DCC23237c45
Account 9: 0x71bE63f3384f5fb98991eACcB29I5e00DDB1aCE9
```

All have private keys available in Ganache GUI.

---

## Troubleshooting

### Port 7545 Already in Use
```powershell
# Kill process on port 7545
netstat -ano | findstr :7545
taskkill /PID <PID> /F

# Or use different port
ganache --host 127.0.0.1 --port 8545
```

### Connection Refused
```powershell
# Check if Ganache is running
Get-Process ganache

# Or test directly
Test-NetConnection localhost -Port 7545
```

### Contract Deployment Failed
```powershell
# Make sure you're using --network ganache
npx hardhat run scripts/deploy.js --network ganache

# Check contract address is correct
cat blockchain/deployment.json
```

---

## Environment Variables (.env)

Create `.env` file in project root:

```
# Ganache Configuration
GANACHE_RPC_URL=http://127.0.0.1:7545
GANACHE_PRIVATE_KEY=0x...  # From Ganache GUI
NETWORK=ganache

# Contract
CONTRACT_ADDRESS=0x1234567890abcdef...  # From deployment output

# Backend
PORT=5000
DB_URI=mongodb://localhost:27017/certificate-system
```

---

## Next Steps

✅ Start Ganache  
✅ Deploy contract  
✅ Update configuration  
✅ Start backend  
✅ Start frontend  
✅ Test certificate system  

Then move to **Sepolia Testnet** or **Ethereum Mainnet**!
