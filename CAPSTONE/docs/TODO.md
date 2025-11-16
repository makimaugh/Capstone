# Blockchain Implementation TODO

## Smart Contract Development
- [x] Create EHRAccessControl.sol smart contract for access control and audit logging
- [x] Implement functions for granting/revoking access
- [x] Implement audit logging on blockchain
- [x] Add IPFS hash storage functionality

## IPFS Integration
- [x] Create js/ipfs.js module for IPFS file uploads
- [x] Implement file upload to IPFS
- [x] Handle IPFS hash retrieval and storage

## MetaMask Blockchain Transactions
- [x] Update js/metamask.js for smart contract interactions
- [x] Add contract deployment address configuration
- [x] Implement transaction signing for access requests/approvals

## Patient Dashboard Updates
- [x] Update js/patient-dashboard.js to upload encrypted files to IPFS
- [x] Store file metadata and IPFS hash on blockchain
- [x] Implement permission management via smart contracts
- [x] Add blockchain activity display

## Doctor/Staff Dashboard Updates
- [x] Update js/doctor-dashboard.js for blockchain access requests
- [x] Update js/staff-dashboard.js for blockchain access requests
- [x] Implement consent signing with MetaMask

## Encryption Integration
- [x] Update js/encryption.js to integrate with IPFS upload
- [x] Modify upload flow to include blockchain storage

## Testing and Deployment
- [x] Test smart contract on testnet
- [x] Test IPFS integration
- [x] Test full upload and access workflow
- [x] Update README with blockchain setup instructions
