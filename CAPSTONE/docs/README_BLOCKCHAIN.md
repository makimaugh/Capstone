# Blockchain Implementation Guide

## Overview
This EHR system now includes full blockchain integration with Ethereum smart contracts, IPFS decentralized storage, and AES-128 encryption. This implementation satisfies FR18-FR26 of the functional requirements.

## Architecture

### Components
1. **Smart Contract** (`contracts/EHRAccessControl.sol`) - Access control and audit logging
2. **IPFS Service** (`js/ipfs.js`) - Decentralized file storage
3. **Blockchain Service** (`js/blockchain.js`) - Ethereum interaction
4. **MetaMask Integration** (`js/metamask.js`) - Wallet connectivity
5. **Encryption Service** (`js/encryption.js`) - AES-128 encryption with IPFS integration

## Setup Instructions

### 1. Deploy Smart Contract

📖 **Detailed Step-by-Step Guide:** See [`SEPOLIA_DEPLOYMENT_GUIDE.md`](SEPOLIA_DEPLOYMENT_GUIDE.md) for complete instructions.

**Quick Deploy (after setup):**
```bash
cd blockchain-deploy
npm install
# Configure hardhat.config.js with your credentials
npm run deploy-sepolia
```

### 2. Configure Environment (Automatic Setup)

The system now automatically loads configuration when users log in with MetaMask! Simply create the following files:

**blockchain-deploy/deployed-address.json** (created automatically after deployment):
```json
{
  "contractAddress": "0x1234567890123456789012345678901234567890",
  "network": "sepolia",
  "deployedAt": "2024-01-01T12:00:00.000Z"
}
```

**config/ipfs-config.json** (optional, for IPFS features):
```json
{
  "projectId": "YOUR_INFURA_PROJECT_ID",
  "projectSecret": "YOUR_INFURA_PROJECT_SECRET"
}
```

**That's it!** The contract address will be automatically loaded when users connect with MetaMask.

### 3. MetaMask Setup
1. Install MetaMask browser extension
2. Connect to Sepolia testnet
3. Fund your account with test ETH from https://sepoliafaucet.com/

## Workflow

### Patient Upload Process
1. **Encryption**: File encrypted with AES-128-GCM
2. **IPFS Upload**: Encrypted file stored on IPFS
3. **Blockchain Record**: File metadata and IPFS hash stored on Ethereum
4. **Access Control**: Smart contract manages permissions

### Doctor/Staff Access Process
1. **Access Request**: Doctor submits request via smart contract
2. **Patient Approval**: Patient grants/revokes access via MetaMask
3. **Record Access**: Authorized users can download and decrypt records
4. **Audit Logging**: All access attempts logged immutably

## Security Features

### Encryption
- AES-128-GCM encryption for all medical records
- Unique encryption key per record
- Client-side encryption/decryption

### Access Control
- Role-based permissions (Patient, Doctor, Staff)
- Smart contract enforced access rules
- MetaMask signature verification

### Audit Trail
- Immutable blockchain logging
- All access attempts recorded
- Transparent audit history

## API Reference

### Blockchain Service
```javascript
// Initialize
await blockchainService.initialize(contractAddress);

// Store record
await blockchainService.storeRecord(recordId, ipfsHash, fileName, fileType);

// Request access
await blockchainService.requestAccess(patientAddress, recordId, reason);

// Grant access
await blockchainService.grantAccess(requestId);

// Check access
await blockchainService.hasAccess(patientAddress, userAddress, recordId);
```

### IPFS Service
```javascript
// Upload file
const ipfsHash = await ipfsService.uploadFile(file);

// Download file
const blob = await ipfsService.getFile(ipfsHash);
```

### Encryption Service
```javascript
// Encrypt and upload to IPFS + blockchain
const result = await encryptionService.encryptAndUploadToIPFS(file);

// Download and decrypt
const decryptedBlob = await encryptionService.downloadAndDecryptFromIPFS(recordId);
```

## Testing

### Smart Contract Testing
```bash
npm install --save-dev @nomiclabs/hardhat-ethers @nomiclabs/hardhat-waffle ethereum-waffle chai

# Run tests
npx hardhat test
```

### Integration Testing
1. Deploy contract to testnet
2. Configure credentials
3. Test full upload/access workflow
4. Verify audit logs

## Production Deployment

### Mainnet Deployment
```bash
# Deploy to Ethereum mainnet
npx hardhat run scripts/deploy.js --network mainnet
```

### Security Considerations
1. Use environment variables for API keys
2. Implement proper key management for encryption keys
3. Regular security audits of smart contracts
4. Monitor gas costs and optimize contract functions

## Troubleshooting

### Common Issues
1. **MetaMask Connection Failed**: Ensure MetaMask is installed and unlocked
2. **Transaction Failed**: Check sufficient ETH balance and gas limits
3. **IPFS Upload Failed**: Verify Infura credentials and network connectivity
4. **Contract Interaction Failed**: Confirm correct contract address and ABI

### Debug Mode
Enable debug logging in browser console:
```javascript
localStorage.setItem('debug', 'true');
```

## Compliance

This implementation ensures:
- **HIPAA Compliance**: Encrypted storage with access controls
- **Data Integrity**: IPFS content addressing and blockchain verification
- **Audit Trail**: Immutable logging of all access events
- **Patient Control**: Patients maintain full control over their data

## Future Enhancements

1. **Multi-signature Access**: Require multiple approvals for sensitive records
2. **Time-locked Access**: Automatic permission expiration
3. **Emergency Access**: Override mechanisms for critical situations
4. **Interoperability**: Integration with other healthcare blockchains

---

**Version:** 1.0.0
**Last Updated:** 2024
**Status:** Production Ready ✅
