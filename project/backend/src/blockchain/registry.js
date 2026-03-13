const { ethers } = require("ethers");
const { blockchain } = require("../config");

// Minimal ABI for the simplified CertificateRegistry contract
const REGISTRY_ABI = [
  "function issueCertificate(string memory rollNumber, string memory studentData) public returns (bool)",
  "function verifyCertificate(string memory rollNumber) public view returns (bool exists, bool isValid)",
  "function revokeCertificate(string memory rollNumber) public returns (bool)"
];

function getProvider() {
  const rpcUrl = blockchain.rpcUrl;
  console.log(`[Blockchain] Connecting to RPC: ${rpcUrl}`);
  return new ethers.JsonRpcProvider(rpcUrl);
}

function getContract(readOnly = true) {
  const provider = getProvider();

  if (!blockchain.contractAddress) {
    throw new Error("CERTIFICATE_REGISTRY_ADDRESS not configured in .env");
  }

  console.log(`[Blockchain] Contract Address: ${blockchain.contractAddress}`);

  if (readOnly) {
    return new ethers.Contract(blockchain.contractAddress, REGISTRY_ABI, provider);
  }

  // For local development, use the private key from environment
  const privateKey = process.env.INSTITUTE_PRIVATE_KEY || 
                     process.env.BLOCKCHAIN_PRIVATE_KEY || 
                     process.env.GANACHE_PRIVATE_KEY;
  
  if (!privateKey) {
    throw new Error("No private key configured (set INSTITUTE_PRIVATE_KEY, BLOCKCHAIN_PRIVATE_KEY, or GANACHE_PRIVATE_KEY in .env)");
  }

  const wallet = new ethers.Wallet(privateKey, provider);
  console.log(`[Blockchain] Wallet Address: ${wallet.address}`);
  return new ethers.Contract(blockchain.contractAddress, REGISTRY_ABI, wallet);
}

async function verifyCertificateHash(rollNumber) {
  const contract = getContract(true);
  const [exists, isValid] = await contract.verifyCertificate(rollNumber);
  return { exists, isValid };
}

async function issueCertificateOnChain(rollNumber, studentData) {
  try {
    // Validate contract address is set
    if (!blockchain.contractAddress) {
      throw new Error("CERTIFICATE_REGISTRY_ADDRESS not configured in .env");
    }
    
    const contract = getContract(false);
    // studentData should be a JSON string with student info
    const tx = await contract.issueCertificate(rollNumber, studentData);
    const receipt = await tx.wait();
    return receipt.hash || tx.hash;
  } catch (error) {
    console.error("Error issuing certificate on chain:", error.message);
    throw error;
  }
}

async function revokeCertificateOnChain(rollNumber) {
  const contract = getContract(false);
  const tx = await contract.revokeCertificate(rollNumber);
  await tx.wait();
  return tx.hash;
}

module.exports = {
  verifyCertificateHash,
  issueCertificateOnChain,
  revokeCertificateOnChain
};

