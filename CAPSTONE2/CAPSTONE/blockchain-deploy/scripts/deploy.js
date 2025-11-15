const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying EHR Access Control Smart Contract...");

  // Get the ContractFactory and Signers here
  const EHRAccessControl = await ethers.getContractFactory("EHRAccessControl");
  const ehrAccessControl = await EHRAccessControl.deploy();

  await ehrAccessControl.deployed();

  console.log("✅ EHRAccessControl deployed to:", ehrAccessControl.address);

  // Save the contract address to a file
  const fs = require("fs");
  const deployedAddress = {
    contractAddress: ehrAccessControl.address,
    network: network.name,
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync("deployed-address.json", JSON.stringify(deployedAddress, null, 2));
  console.log("📄 Contract address saved to deployed-address.json");

  console.log("🎉 Deployment completed successfully!");
  console.log("📋 Contract Address:", ehrAccessControl.address);
  console.log("🌐 Network:", network.name);

  // Verify contract on Etherscan (for Sepolia/Mainnet)
  if (network.name !== "hardhat") {
    console.log("⏳ Waiting for block confirmations...");
    await ehrAccessControl.deployTransaction.wait(6);

    console.log("🔍 Verifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: ehrAccessControl.address,
        constructorArguments: [],
      });
      console.log("✅ Contract verified on Etherscan!");
    } catch (error) {
      console.log("❌ Contract verification failed:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
