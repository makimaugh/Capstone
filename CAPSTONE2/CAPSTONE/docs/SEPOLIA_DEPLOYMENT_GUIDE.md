# 🚀 Complete Sepolia Testnet Deployment Guide

This guide provides step-by-step instructions to deploy your EHR blockchain smart contract to Ethereum Sepolia testnet and configure your application to use it.

## 📋 Prerequisites

### 1. Install Node.js
```bash
# Download and install Node.js 16+ from:
# https://nodejs.org/en/download/

# Verify installation
node --version
npm --version
```

### 2. Install MetaMask Browser Extension
1. Go to https://metamask.io/download/
2. Install the extension for your browser
3. Create or import a wallet
4. **Important:** Save your seed phrase securely!

### 3. Create Infura Account
1. Go to https://infura.io/
2. Sign up for a free account
3. Create a new project
4. Note down your **Project ID** and **Project Secret**

### 4. Get Sepolia Test ETH
1. Go to https://sepoliafaucet.com/
2. Connect your MetaMask wallet
3. Request test ETH (you'll need ~0.1 ETH for deployment)

## 🛠️ Step 1: Set Up Deployment Environment

### 1.1 Navigate to Blockchain Deploy Directory
```bash
cd blockchain-deploy
```

### 1.2 Install Dependencies
```bash
npm install
```

This will install:
- Hardhat (Ethereum development environment)
- Ethers.js (Ethereum library)
- Other development dependencies

### 1.3 Verify Contract File
Ensure your smart contract is in the correct location:
```
blockchain-deploy/
├── contracts/
│   └── EHRAccessControl.sol  ← Your smart contract
├── scripts/
│   └── deploy.js            ← Deployment script
├── hardhat.config.js        ← Hardhat configuration
└── package.json             ← Dependencies
```

## 🔐 Step 2: Configure Your Credentials

### 2.1 Get Your MetaMask Private Key
**⚠️ SECURITY WARNING: Never share your private key!**

1. Open MetaMask extension
2. Click the account icon (circle with your account)
3. Go to "Account details"
4. Click "Export Private Key"
5. Enter your MetaMask password
6. **Copy the private key** (it starts with `0x`)

### 2.2 Configure Hardhat
Edit `hardhat.config.js`:

```javascript
require("@nomiclabs/hardhat-waffle");

module.exports = {
  solidity: "0.8.19",
  networks: {
    hardhat: {
      chainId: 1337
    },
    sepolia: {
      url: "https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID",  // ← Replace with your Infura Project ID
      accounts: ["YOUR_PRIVATE_KEY"]  // ← Replace with your MetaMask private key
    }
  }
};
```

**Example:**
```javascript
sepolia: {
  url: "https://sepolia.infura.io/v3/1234567890abcdef1234567890abcdef",
  accounts: ["0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"]
}
```

### 2.3 Verify Configuration
```bash
# Check if Hardhat can connect to Sepolia
npx hardhat run scripts/deploy.js --network sepolia --dry-run
```

## 🚀 Step 3: Deploy to Sepolia

### 3.1 Compile the Contract
```bash
npm run compile
```

You should see:
```
Compiling 1 file with 0.8.19
Compilation finished successfully
```

### 3.2 Deploy to Sepolia Testnet
```bash
npm run deploy-sepolia
```

**Expected Output:**
```
🚀 Deploying EHR Access Control Smart Contract...
✅ EHRAccessControl deployed to: 0x1234567890123456789012345678901234567890
📄 Contract address saved to deployed-address.json
🎉 Deployment completed successfully!
📋 Contract Address: 0x1234567890123456789012345678901234567890
🌐 Network: sepolia
```

### 3.3 Verify Deployment
Check that `deployed-address.json` was created:
```json
{
  "contractAddress": "0x1234567890123456789012345678901234567890",
  "network": "sepolia",
  "deployedAt": "2024-01-01T12:00:00.000Z"
}
```

### 3.4 Verify on Etherscan (Optional)
1. Go to https://sepolia.etherscan.io/
2. Search for your contract address
3. You should see the deployment transaction

## 🔧 Step 4: Configure Frontend

### 4.1 The Contract Address is Already Configured!
Thanks to the automatic configuration system, your frontend will automatically load the deployed contract address from `deployed-address.json` when users connect with MetaMask.

**No manual updates needed!** 🎉

### 4.2 Optional: Configure IPFS (for file uploads)
If you want to enable IPFS file storage, create `config/ipfs-config.json`:

```json
{
  "projectId": "YOUR_INFURA_PROJECT_ID",
  "projectSecret": "YOUR_INFURA_PROJECT_SECRET"
}
```

## 🧪 Step 5: Test the Deployment

### 5.1 Start Your Web Server
```bash
# From the main project directory
python -m http.server 8000
```

### 5.2 Open the Application
Go to http://localhost:8000

### 5.3 Test MetaMask Connection
1. Select a user role (Patient/Doctor/Staff)
2. Click "Login with MetaMask"
3. Approve the connection in MetaMask
4. Sign the authentication message

**Expected:** You should be redirected to the dashboard, and see in browser console:
```
✅ Configuration loaded automatically
⛓️ Blockchain service initialized
📄 Contract address: 0x1234567890123456789012345678901234567890
```

### 5.4 Test Blockchain Features (as Patient)
1. Go to "Upload Record" section
2. Select a file to upload
3. Click "Upload"

**Expected:** File gets encrypted, uploaded to IPFS, and metadata stored on blockchain

### 5.5 Test Access Requests (as Doctor)
1. Login as Doctor
2. Go to "Access Requests" section
3. Request access to a patient's record

**Expected:** Access request is submitted to the smart contract

### 5.6 Verify on Blockchain
1. Go to https://sepolia.etherscan.io/
2. Search for your contract address
3. Check "Transactions" tab to see all blockchain activity

## 🔍 Troubleshooting

### Issue: "MetaMask not detected"
**Solution:** Make sure MetaMask extension is installed and enabled

### Issue: "insufficient funds"
**Solution:** Get more test ETH from https://sepoliafaucet.com/

### Issue: "Invalid Infura project ID"
**Solution:** Double-check your Infura Project ID in `hardhat.config.js`

### Issue: "Contract deployment failed"
**Solution:**
1. Check your private key is correct
2. Ensure you have enough test ETH (~0.05 ETH)
3. Verify network is set to Sepolia in MetaMask

### Issue: "Configuration not loaded"
**Solution:** Check that `deployed-address.json` exists in `blockchain-deploy/` directory

### Issue: "IPFS upload failed"
**Solution:** Add IPFS credentials to `config/ipfs-config.json`

## 📊 Verify Everything Works

### Check Browser Console Logs
When you login with MetaMask, you should see:
```
⚙️ Configuration module loaded
✅ Configuration loaded automatically
⛓️ Blockchain service initialized
📄 Contract address: 0x...
👤 Connected account: 0x...
✅ Blockchain service initialized with MetaMask
```

### Check Blockchain Activity
1. Upload a record as patient
2. Check Etherscan for new transactions
3. Verify the contract address matches

### Test Full Workflow
1. **Patient:** Upload medical record
2. **Doctor:** Request access
3. **Patient:** Grant access
4. **Doctor:** View record
5. **Patient:** Check audit logs

## 🎉 Success Checklist

- [ ] Node.js installed
- [ ] MetaMask configured with Sepolia network
- [ ] Infura account created
- [ ] Test ETH received
- [ ] Contract deployed successfully
- [ ] `deployed-address.json` created
- [ ] Frontend loads configuration automatically
- [ ] MetaMask login works
- [ ] File upload works
- [ ] Access requests work
- [ ] Blockchain transactions visible on Etherscan

## 🚀 Next Steps

Once everything works on Sepolia, you can:

1. **Deploy to Mainnet:**
   ```bash
   npm run deploy-mainnet
   ```

2. **Update Configuration:**
   - Edit `hardhat.config.js` with mainnet Infura URL and real ETH private key
   - Update `deployed-address.json` with mainnet contract address

3. **Production Deployment:**
   - Use environment variables for sensitive data
   - Implement proper key management
   - Set up monitoring and alerts

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all prerequisites are met
3. Check browser console for error messages
4. Ensure MetaMask is connected to Sepolia network

**Happy deploying! 🚀**
