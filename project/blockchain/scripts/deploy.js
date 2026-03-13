const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🚀 DEPLOYING TO GANACHE");
  console.log("=".repeat(50));

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deploying from account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH");

  // Deploy contract
  console.log("\n📦 Deploying CertificateRegistry contract...");

  const CertificateRegistry = await hre.ethers.getContractFactory("CertificateRegistry");
  const certificateRegistry = await CertificateRegistry.deploy();

  await certificateRegistry.waitForDeployment();

  const address = await certificateRegistry.getAddress();

  console.log("\n✅ CONTRACT DEPLOYED SUCCESSFULLY!");
  console.log("=".repeat(50));
  console.log("📍 Contract Address:", address);
  console.log("👤 Owner:", deployer.address);
  console.log("⛓️  Network: Ganache (localhost:7545)");

  // Save deployment info
  const deployment = {
    address: address,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    network: "ganache",
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString()
  };

  const deploymentPath = path.join(__dirname, "../deployment.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deployment, null, 2));

  console.log("\n💾 Deployment info saved to:", deploymentPath);

  // Verify contract is deployed
  const code = await hre.ethers.provider.getCode(address);
  console.log("📝 Contract code length:", code.length, "bytes");

  console.log("\n🎯 NEXT STEPS:");
  console.log("1. Open Ganache GUI");
  console.log("2. Go to 'Transactions' tab");
  console.log("3. You should see the contract deployment transaction");
  console.log("4. Go to 'Blocks' tab to see the deployment block");
  console.log("5. Copy contract address to backend/.env:");
  console.log("   GANACHE_CONTRACT_ADDRESS=" + address);

  console.log("\n✨ Deployment complete! Check Ganache GUI now!");
  console.log("=".repeat(50));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ DEPLOYMENT FAILED:");
    console.error(error);
    process.exit(1);
  });
