const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

class BlockchainService {
  constructor() {
    // Connect to local JSON-RPC (Hardhat/Ganache)
    this.provider = new ethers.JsonRpcProvider(
      process.env.BLOCKCHAIN_RPC_URL ||
        process.env.GANACHE_RPC_URL ||
        'http://127.0.0.1:8545'
    );
    
    // Load contract ABI
    const contractPath = path.join(
      __dirname,
      '../../../blockchain/artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json'
    );
    
    if (fs.existsSync(contractPath)) {
      const contractData = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
      this.contractABI = contractData.abi;
    }
    
    // Load deployed contract address
    this.contractAddress = process.env.CERTIFICATE_REGISTRY_ADDRESS;

    const deploymentPath = path.join(__dirname, '../../../blockchain/deployment.json');
    
    if (!this.contractAddress && fs.existsSync(deploymentPath)) {
      const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
      this.contractAddress = deployment.address;
    }
    
    // Use Ganache account #0 private key
    // IMPORTANT: In Ganache GUI, get the private key from Account 0
    this.wallet = new ethers.Wallet(
      process.env.GANACHE_PRIVATE_KEY ||
      process.env.BLOCKCHAIN_PRIVATE_KEY ||
      process.env.INSTITUTE_PRIVATE_KEY ||
      '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      this.provider
    );
    
    // Create contract instance
    if (this.contractAddress && this.contractABI) {
      this.contract = new ethers.Contract(
        this.contractAddress,
        this.contractABI,
        this.wallet
      );
      
      console.log('✅ Blockchain service initialized');
      console.log('Contract Address:', this.contractAddress);
      console.log('Wallet Address:', this.wallet.address);
    } else {
      console.warn('⚠️  Blockchain service not fully initialized - missing contract or ABI');
    }
  }

  /**
   * Issue certificate to blockchain (Ganache)
   * All data stored on-chain, transaction visible in Ganache GUI
   */
  async issueCertificateOnChain(studentData) {
    try {
      const {
        rollNumber,
        firstName,
        lastName,
        branch,
        dob,
        yearOfJoining,
        yearOfPassing,
        cgpa,
        certificateId
      } = studentData;

      console.log('\n⛓️  ISSUING CERTIFICATE TO BLOCKCHAIN (GANACHE)');
      console.log('Roll Number:', rollNumber);
      console.log('Student:', `${firstName} ${lastName}`);

      // Create JSON string with ALL certificate data
      const studentDataJSON = JSON.stringify({
        certificateId,
        rollNumber,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`,
        branch,
        dob: new Date(dob).toISOString().split('T')[0],
        yearOfJoining,
        yearOfPassing,
        cgpa: cgpa || 0,
        instituteName: 'Srinivasa Ramanujan Institute of Technology',
        instituteLocation: 'Rotarypuram Village, BK Samudram Mandal, Ananthapuramu - 515701',
        issuedAt: new Date().toISOString()
      });

      console.log('📦 Data size:', studentDataJSON.length, 'bytes');

      // Send transaction to Ganache
      const tx = await this.contract.issueCertificate(
        rollNumber.toUpperCase(),
        studentDataJSON
      );

      console.log('📤 Transaction sent to Ganache!');
      console.log('TX Hash:', tx.hash);
      console.log('👀 Check Ganache GUI - Transactions tab to see this!');

      // Wait for confirmation
      const receipt = await tx.wait();

      console.log('✅ TRANSACTION CONFIRMED ON GANACHE!');
      console.log('Block Number:', receipt.blockNumber);
      console.log('Gas Used:', receipt.gasUsed.toString());
      console.log('Status:', receipt.status === 1 ? 'SUCCESS' : 'FAILED');
      console.log('🎯 Visible in Ganache: Blocks tab → Block #' + receipt.blockNumber);

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        certificateId,
        rollNumber: rollNumber.toUpperCase(),
        ganacheVisible: true
      };

    } catch (error) {
      console.error('\n❌ BLOCKCHAIN ERROR:', error.message);
      
      if (error.message.includes('nonce')) {
        console.error('💡 Try restarting Ganache or use a different account');
      }
      if (error.message.includes('insufficient funds')) {
        console.error('💡 Make sure Ganache account has ETH');
      }
      
      throw new Error(`Failed to store certificate on blockchain: ${error.message}`);
    }
  }

  /**
   * Get certificate from blockchain
   */
  async getCertificateFromChain(rollNumber) {
    try {
      console.log('\n🔍 Retrieving certificate from Ganache blockchain...');
      console.log('Roll Number:', rollNumber);

      const result = await this.contract.getCertificate(rollNumber.toUpperCase());

      // Parse JSON data
      const data = JSON.parse(result.studentData);

      console.log('✅ Certificate found on blockchain!');
      console.log('Issued At:', new Date(Number(result.issuedAt) * 1000).toLocaleString());

      return {
        rollNumber: result.rollNumber,
        firstName: data.firstName,
        lastName: data.lastName,
        fullName: data.fullName,
        branch: data.branch,
        dob: data.dob,
        yearOfJoining: data.yearOfJoining,
        yearOfPassing: data.yearOfPassing,
        cgpa: data.cgpa,
        certificateId: data.certificateId,
        issuedAt: new Date(Number(result.issuedAt) * 1000),
        issuedBy: result.issuedBy,
        isValid: result.isValid,
        source: 'GANACHE_BLOCKCHAIN'
      };

    } catch (error) {
      console.error('❌ Error retrieving certificate:', error.message);
      throw new Error(`Failed to retrieve certificate: ${error.message}`);
    }
  }

  /**
   * Verify certificate on blockchain
   */
  async verifyCertificate(rollNumber) {
    try {
      const result = await this.contract.verifyCertificate(rollNumber.toUpperCase());

      return {
        exists: result.exists,
        isValid: result.isValid,
        isRevoked: !result.isValid
      };

    } catch (error) {
      console.error('❌ Verification error:', error.message);
      return {
        exists: false,
        isValid: false,
        isRevoked: false
      };
    }
  }

  /**
   * Revoke certificate on blockchain
   */
  async revokeCertificate(rollNumber, reason) {
    try {
      console.log('\n🚫 Revoking certificate on Ganache...');

      const tx = await this.contract.revokeCertificate(rollNumber.toUpperCase());
      const receipt = await tx.wait();

      console.log('✅ Certificate revoked on blockchain');
      console.log('TX Hash:', receipt.hash);
      console.log('👀 Check Ganache GUI for revocation transaction');

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };

    } catch (error) {
      console.error('❌ Revocation error:', error.message);
      throw new Error(`Failed to revoke certificate: ${error.message}`);
    }
  }

  /**
   * Get total certificates on blockchain
   */
  async getTotalCertificates() {
    try {
      const total = await this.contract.getTotalCertificates();
      return Number(total);
    } catch (error) {
      console.error('❌ Error getting total:', error.message);
      return 0;
    }
  }

  /**
   * Check Ganache connection
   */
  async checkConnection() {
    try {
      const network = await this.provider.getNetwork();
      const blockNumber = await this.provider.getBlockNumber();
      const balance = await this.provider.getBalance(this.wallet.address);

      return {
        connected: true,
        network: {
          name: network.name,
          chainId: Number(network.chainId)
        },
        blockNumber,
        wallet: {
          address: this.wallet.address,
          balance: ethers.formatEther(balance) + ' ETH'
        }
      };

    } catch (error) {
      return {
        connected: false,
        error: error.message
      };
    }
  }
}

module.exports = new BlockchainService();
