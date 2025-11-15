# EHR Blockchain Deployment

This directory contains the smart contract deployment setup for the EHR Blockchain System.

📖 **For complete step-by-step deployment instructions, see:** [`../docs/SEPOLIA_DEPLOYMENT_GUIDE.md`](../docs/SEPOLIA_DEPLOYMENT_GUIDE.md)

## Prerequisites

1. **Node.js** (v16 or higher) - Download from https://nodejs.org/
2. **MetaMask Wallet** - Install browser extension
3. **Infura Account** - Sign up at https://infura.io/
4. **Test ETH** - For Sepolia testnet (get from https://sepoliafaucet.com/)

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Networks**

   Edit `hardhat.config.js` and replace:
   - `YOUR_INFURA_PROJECT_ID` with your Infura project ID
   - `YOUR_PRIVATE_KEY` with your wallet's private key (never commit this!)

3. **Compile Contracts**
   ```bash
   npm run compile
   ```

## Deployment

### Local Development (Hardhat Network)
```bash
npx hardhat run scripts/deploy.js --network hardhat
```

### Sepolia Testnet
```bash
npm run deploy-sepolia
```

### Ethereum Mainnet
```bash
npm run deploy-mainnet
```

## After Deployment

1. **Copy Contract Address**
   - The deployment script will create `deployed-address.json`
   - Copy the `contractAddress` value

2. **Update Frontend Configuration**
   - Open `js/blockchain.js`
   - Replace the placeholder contract address with the deployed address

3. **Test the System**
   - Start the web server: `python -m http.server 8000`
   - Open http://localhost:8000
   - Test the full blockchain workflow

## Contract Functions

The `EHRAccessControl` contract provides:

- `storeRecord()` - Store encrypted file metadata on blockchain
- `requestAccess()` - Request access to patient records
- `grantAccess()` - Patient grants access permission
- `revokeAccess()` - Revoke access permission
- `hasAccess()` - Check if user has access to a record
- `getRecord()` - Retrieve record metadata
- `getAuditLogs()` - Get immutable audit trail

## Security Notes

- Never commit private keys to version control
- Use environment variables for sensitive data in production
- Test thoroughly on testnet before mainnet deployment
- Keep contract addresses and ABIs secure

## Troubleshooting

**Compilation Errors:**
- Ensure Solidity version matches (0.8.19)
- Check for syntax errors in the contract

**Deployment Failures:**
- Verify Infura credentials
- Ensure sufficient test ETH balance
- Check network connectivity

**MetaMask Issues:**
- Ensure correct network selected in MetaMask
- Verify contract address is updated in frontend

## Support

For issues, check:
- Hardhat documentation: https://hardhat.org/
- Solidity documentation: https://docs.soliditylang.org/
- Ethers.js documentation: https://docs.ethers.org/
