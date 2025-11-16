# Backend Integration Guide - EHR Blockchain System

## 🎯 Complete Guide to Make Everything Real

This guide provides **step-by-step instructions** to replace simulated features with real blockchain and backend implementations.

---

## 📋 Table of Contents

1. [IPFS File Uploads](#1-ipfs-file-uploads)
2. [Ethereum Blockchain Transactions](#2-ethereum-blockchain-transactions)
3. [Smart Contract Interactions](#3-smart-contract-interactions)
4. [MetaMask Signatures](#4-metamask-signatures)
5. [Permanent Data Storage](#5-permanent-data-storage)
6. [Backend API Calls](#6-backend-api-calls)
7. [Complete Integration Example](#7-complete-integration-example)

---

## 1. IPFS File Uploads

### Current State (Simulated):
```javascript
// Fake IPFS hash generation
const ipfsHash = 'Qm' + Math.random().toString(36).substring(2, 15);
```

### ✅ How to Make It Real:

#### Option A: Using Pinata (Recommended - Easiest)

**Step 1: Get Pinata API Key**
```
1. Sign up at https://pinata.cloud
2. Get API Key and Secret from dashboard
3. Free tier: 1GB storage
```

**Step 2: Install Dependencies**
```bash
npm install axios form-data
```

**Step 3: Create IPFS Service**
```javascript
// js/ipfs-service.js
class IPFSService {
    constructor() {
        this.pinataApiKey = 'YOUR_PINATA_API_KEY';
        this.pinataSecretKey = 'YOUR_PINATA_SECRET_KEY';
        this.pinataEndpoint = 'https://api.pinata.cloud/pinning/pinFileToIPFS';
    }

    async uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);

        // Optional: Add metadata
        const metadata = JSON.stringify({
            name: file.name,
            keyvalues: {
                uploadedBy: 'EHR-System',
                timestamp: new Date().toISOString()
            }
        });
        formData.append('pinataMetadata', metadata);

        try {
            const response = await fetch(this.pinataEndpoint, {
                method: 'POST',
                headers: {
                    'pinata_api_key': this.pinataApiKey,
                    'pinata_secret_api_key': this.pinataSecretKey
                },
                body: formData
            });

            const data = await response.json();
            
            if (data.IpfsHash) {
                console.log('✅ File uploaded to IPFS:', data.IpfsHash);
                return {
                    ipfsHash: data.IpfsHash,
                    size: data.PinSize,
                    timestamp: data.Timestamp
                };
            } else {
                throw new Error('IPFS upload failed');
            }
        } catch (error) {
            console.error('❌ IPFS upload error:', error);
            throw error;
        }
    }

    async uploadEncryptedData(encryptedData, fileName) {
        // Convert base64 encrypted data to Blob
        const byteCharacters = atob(encryptedData);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/octet-stream' });
        
        // Create File from Blob
        const file = new File([blob], fileName + '.encrypted', {
            type: 'application/octet-stream'
        });

        return await this.uploadFile(file);
    }

    getIPFSUrl(ipfsHash) {
        return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
    }

    async downloadFile(ipfsHash) {
        const url = this.getIPFSUrl(ipfsHash);
        const response = await fetch(url);
        return await response.blob();
    }
}

// Initialize
const ipfsService = new IPFSService();
```

**Step 4: Update Upload Function**
```javascript
// In patient-dashboard.js - Replace simulated IPFS upload
async function uploadRecord() {
    // ... existing code ...
    
    // Step 1: Encrypt file (already real)
    const encryptedPackage = await encryptionService.encryptFile(file);
    
    // Step 2: REAL IPFS Upload
    window.DashboardCommon.showNotification('📤 Uploading to IPFS...', 'info');
    
    try {
        const ipfsResult = await ipfsService.uploadEncryptedData(
            encryptedPackage.encryptedData,
            file.name
        );
        
        console.log('✅ Real IPFS hash:', ipfsResult.ipfsHash);
        
        // Use real IPFS hash
        const newRecord = {
            // ... other fields ...
            ipfsHash: ipfsResult.ipfsHash, // REAL hash now!
            ipfsUrl: ipfsService.getIPFSUrl(ipfsResult.ipfsHash)
        };
        
    } catch (error) {
        window.DashboardCommon.showNotification('IPFS upload failed: ' + error.message, 'error');
    }
}
```

#### Option B: Using IPFS HTTP Client (Self-hosted)

**Step 1: Install IPFS**
```bash
# Install IPFS Desktop or CLI
# https://docs.ipfs.tech/install/

# Or use Docker
docker run -d --name ipfs_host -p 5001:5001 ipfs/go-ipfs
```

**Step 2: Install JS Library**
```bash
npm install ipfs-http-client
```

**Step 3: Create IPFS Service**
```javascript
import { create } from 'ipfs-http-client';

const ipfs = create({
    host: 'localhost',
    port: 5001,
    protocol: 'http'
});

async function uploadToIPFS(file) {
    const added = await ipfs.add(file);
    return added.path; // Returns IPFS hash
}
```

#### Option C: Using Web3.Storage (Free & Easy)

**Step 1: Get API Token**
```
1. Sign up at https://web3.storage
2. Get free API token
3. 1TB free storage
```

**Step 2: Implementation**
```javascript
import { Web3Storage } from 'web3.storage';

const client = new Web3Storage({ token: 'YOUR_API_TOKEN' });

async function uploadToWeb3Storage(file) {
    const cid = await client.put([file]);
    return cid; // Returns IPFS CID
}
```

---

## 2. Ethereum Blockchain Transactions

### Current State (Simulated):
```javascript
// Fake transaction hash
const txHash = '0x' + Math.random().toString(16).substring(2, 66);
```

### ✅ How to Make It Real:

#### Step 1: Set Up Development Environment

**Install Dependencies:**
```bash
npm install ethers hardhat @nomiclabs/hardhat-ethers
```

**Initialize Hardhat:**
```bash
npx hardhat init
```

#### Step 2: Create Smart Contract

**File: `contracts/EHRStorage.sol`**
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract EHRStorage {
    struct MedicalRecord {
        string ipfsHash;
        string fileHash;
        address patient;
        uint256 timestamp;
        bool exists;
    }
    
    struct AccessPermission {
        address patient;
        address accessor;
        uint256 grantedAt;
        uint256 expiresAt;
        bool isActive;
    }
    
    // Mappings
    mapping(bytes32 => MedicalRecord) public records;
    mapping(address => bytes32[]) public patientRecords;
    mapping(bytes32 => AccessPermission[]) public recordPermissions;
    
    // Events
    event RecordAdded(bytes32 indexed recordId, address indexed patient, string ipfsHash);
    event AccessGranted(bytes32 indexed recordId, address indexed patient, address indexed accessor);
    event AccessRevoked(bytes32 indexed recordId, address indexed patient, address indexed accessor);
    event RecordAccessed(bytes32 indexed recordId, address indexed accessor);
    
    // Add medical record
    function addRecord(
        string memory _ipfsHash,
        string memory _fileHash
    ) public returns (bytes32) {
        bytes32 recordId = keccak256(abi.encodePacked(_ipfsHash, msg.sender, block.timestamp));
        
        require(!records[recordId].exists, "Record already exists");
        
        records[recordId] = MedicalRecord({
            ipfsHash: _ipfsHash,
            fileHash: _fileHash,
            patient: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });
        
        patientRecords[msg.sender].push(recordId);
        
        emit RecordAdded(recordId, msg.sender, _ipfsHash);
        
        return recordId;
    }
    
    // Grant access
    function grantAccess(
        bytes32 _recordId,
        address _accessor,
        uint256 _duration
    ) public {
        require(records[_recordId].exists, "Record does not exist");
        require(records[_recordId].patient == msg.sender, "Not record owner");
        
        AccessPermission memory permission = AccessPermission({
            patient: msg.sender,
            accessor: _accessor,
            grantedAt: block.timestamp,
            expiresAt: block.timestamp + _duration,
            isActive: true
        });
        
        recordPermissions[_recordId].push(permission);
        
        emit AccessGranted(_recordId, msg.sender, _accessor);
    }
    
    // Revoke access
    function revokeAccess(bytes32 _recordId, address _accessor) public {
        require(records[_recordId].patient == msg.sender, "Not record owner");
        
        AccessPermission[] storage permissions = recordPermissions[_recordId];
        for (uint i = 0; i < permissions.length; i++) {
            if (permissions[i].accessor == _accessor && permissions[i].isActive) {
                permissions[i].isActive = false;
                emit AccessRevoked(_recordId, msg.sender, _accessor);
                break;
            }
        }
    }
    
    // Check access
    function hasAccess(bytes32 _recordId, address _accessor) public view returns (bool) {
        if (records[_recordId].patient == _accessor) {
            return true;
        }
        
        AccessPermission[] memory permissions = recordPermissions[_recordId];
        for (uint i = 0; i < permissions.length; i++) {
            if (permissions[i].accessor == _accessor && 
                permissions[i].isActive && 
                block.timestamp < permissions[i].expiresAt) {
                return true;
            }
        }
        
        return false;
    }
    
    // Log access
    function logAccess(bytes32 _recordId) public {
        require(hasAccess(_recordId, msg.sender), "Access denied");
        emit RecordAccessed(_recordId, msg.sender);
    }
    
    // Get patient records
    function getPatientRecords(address _patient) public view returns (bytes32[] memory) {
        return patientRecords[_patient];
    }
}
```

#### Step 3: Deploy Contract

**File: `scripts/deploy.js`**
```javascript
const hre = require("hardhat");

async function main() {
    const EHRStorage = await hre.ethers.getContractFactory("EHRStorage");
    const ehrStorage = await EHRStorage.deploy();
    await ehrStorage.deployed();
    
    console.log("EHRStorage deployed to:", ehrStorage.address);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
```

**Deploy to Testnet:**
```bash
# Deploy to Goerli testnet
npx hardhat run scripts/deploy.js --network goerli

# Or deploy to local network
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
```

#### Step 4: Integrate with Frontend

**File: `js/blockchain-service.js`**
```javascript
import { ethers } from 'ethers';

class BlockchainService {
    constructor() {
        this.contractAddress = 'YOUR_DEPLOYED_CONTRACT_ADDRESS';
        this.contractABI = [ /* ABI from compilation */ ];
        this.provider = null;
        this.signer = null;
        this.contract = null;
    }

    async initialize() {
        if (typeof window.ethereum !== 'undefined') {
            // Connect to MetaMask
            this.provider = new ethers.providers.Web3Provider(window.ethereum);
            await this.provider.send("eth_requestAccounts", []);
            this.signer = this.provider.getSigner();
            
            // Initialize contract
            this.contract = new ethers.Contract(
                this.contractAddress,
                this.contractABI,
                this.signer
            );
            
            console.log('✅ Blockchain service initialized');
            return true;
        } else {
            console.error('❌ MetaMask not installed');
            return false;
        }
    }

    async addRecord(ipfsHash, fileHash) {
        try {
            const tx = await this.contract.addRecord(ipfsHash, fileHash);
            console.log('📤 Transaction sent:', tx.hash);
            
            const receipt = await tx.wait();
            console.log('✅ Transaction confirmed:', receipt.transactionHash);
            
            // Get recordId from event
            const event = receipt.events.find(e => e.event === 'RecordAdded');
            const recordId = event.args.recordId;
            
            return {
                txHash: receipt.transactionHash,
                recordId: recordId,
                blockNumber: receipt.blockNumber
            };
        } catch (error) {
            console.error('❌ Transaction failed:', error);
            throw error;
        }
    }

    async grantAccess(recordId, accessorAddress, durationInDays) {
        const duration = durationInDays * 24 * 60 * 60; // Convert to seconds
        
        try {
            const tx = await this.contract.grantAccess(recordId, accessorAddress, duration);
            const receipt = await tx.wait();
            
            return {
                txHash: receipt.transactionHash,
                blockNumber: receipt.blockNumber
            };
        } catch (error) {
            console.error('❌ Grant access failed:', error);
            throw error;
        }
    }

    async revokeAccess(recordId, accessorAddress) {
        try {
            const tx = await this.contract.revokeAccess(recordId, accessorAddress);
            const receipt = await tx.wait();
            
            return {
                txHash: receipt.transactionHash,
                blockNumber: receipt.blockNumber
            };
        } catch (error) {
            console.error('❌ Revoke access failed:', error);
            throw error;
        }
    }

    async hasAccess(recordId, accessorAddress) {
        return await this.contract.hasAccess(recordId, accessorAddress);
    }

    async logAccess(recordId) {
        try {
            const tx = await this.contract.logAccess(recordId);
            const receipt = await tx.wait();
            return receipt.transactionHash;
        } catch (error) {
            console.error('❌ Log access failed:', error);
            throw error;
        }
    }

    async getPatientRecords(patientAddress) {
        return await this.contract.getPatientRecords(patientAddress);
    }
}

// Initialize
const blockchainService = new BlockchainService();
```

#### Step 5: Update Upload Function with Real Blockchain

```javascript
// In patient-dashboard.js
async function uploadRecord() {
    // ... existing code ...
    
    // Step 1: Encrypt (already real)
    const encryptedPackage = await encryptionService.encryptFile(file);
    
    // Step 2: Upload to IPFS (now real)
    const ipfsResult = await ipfsService.uploadEncryptedData(
        encryptedPackage.encryptedData,
        file.name
    );
    
    // Step 3: REAL Blockchain Transaction
    window.DashboardCommon.showNotification('⛓️ Recording on blockchain...', 'info');
    
    try {
        const blockchainResult = await blockchainService.addRecord(
            ipfsResult.ipfsHash,
            encryptedPackage.hash
        );
        
        console.log('✅ Real transaction hash:', blockchainResult.txHash);
        console.log('✅ Record ID:', blockchainResult.recordId);
        
        // Use real data
        const newRecord = {
            id: mockData.records.length + 1,
            title: title,
            type: type,
            date: date,
            description: description,
            ipfsHash: ipfsResult.ipfsHash, // REAL
            txHash: blockchainResult.txHash, // REAL
            recordId: blockchainResult.recordId, // REAL
            blockNumber: blockchainResult.blockNumber, // REAL
            encrypted: true,
            encryptionAlgorithm: 'AES-128-GCM',
            fileHash: encryptedPackage.hash,
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB'
        };
        
        window.DashboardCommon.showNotification('✅ Record added to blockchain!', 'success');
        
    } catch (error) {
        window.DashboardCommon.showNotification('Blockchain error: ' + error.message, 'error');
    }
}
```

---

## 3. Smart Contract Interactions

### ✅ Complete Integration Pattern

**Initialize on Page Load:**
```javascript
// In patient-dashboard.js
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize blockchain service
    const initialized = await blockchainService.initialize();
    
    if (initialized) {
        // Load records from blockchain
        await loadRecordsFromBlockchain();
    }
    
    // ... rest of initialization ...
});

async function loadRecordsFromBlockchain() {
    try {
        const userAddress = await blockchainService.signer.getAddress();
        const recordIds = await blockchainService.getPatientRecords(userAddress);
        
        console.log('📋 Records on blockchain:', recordIds.length);
        
        // Load each record details
        for (const recordId of recordIds) {
            const record = await blockchainService.contract.records(recordId);
            // Process and display record
        }
    } catch (error) {
        console.error('❌ Failed to load blockchain records:', error);
    }
}
```

**Grant Access with Smart Contract:**
```javascript
async function handleRequestAction(requestId, action) {
    if (action === 'approve') {
        const request = mockData.requests.find(r => r.id === requestId);
        
        window.DashboardCommon.showNotification('Processing on blockchain...', 'info');
        
        try {
            // Get accessor's Ethereum address (would come from backend)
            const accessorAddress = '0x...'; // Doctor/Staff address
            
            // Grant access for 180 days
            const result = await blockchainService.grantAccess(
                recordId,
                accessorAddress,
                180
            );
            
            console.log('✅ Access granted on blockchain:', result.txHash);
            
            window.DashboardCommon.showNotification(
                `Access granted! TX: ${result.txHash.substring(0, 10)}...`,
                'success'
            );
            
        } catch (error) {
            window.DashboardCommon.showNotification('Failed: ' + error.message, 'error');
        }
    }
}
```

**Revoke Access:**
```javascript
async function revokeAccess(permissionId) {
    const permission = mockData.permissions.find(p => p.id === permissionId);
    
    if (confirm(`Revoke access for ${permission.user}?`)) {
        try {
            const result = await blockchainService.revokeAccess(
                permission.recordId,
                permission.userAddress
            );
            
            console.log('✅ Access revoked:', result.txHash);
            
            window.DashboardCommon.showNotification('Access revoked on blockchain!', 'success');
            
        } catch (error) {
            window.DashboardCommon.showNotification('Failed: ' + error.message, 'error');
        }
    }
}
```

---

## 4. MetaMask Signatures

### ✅ Require Signatures for Actions

**Sign Message for Consent:**
```javascript
async function signConsent(action, data) {
    try {
        const signer = blockchainService.signer;
        const address = await signer.getAddress();
        
        // Create message to sign
        const message = `
EHR System - ${action}
Address: ${address}
Data: ${JSON.stringify(data)}
Timestamp: ${new Date().toISOString()}
        `.trim();
        
        // Request signature from MetaMask
        const signature = await signer.signMessage(message);
        
        console.log('✅ Signature:', signature);
        
        return {
            message: message,
            signature: signature,
            address: address
        };
        
    } catch (error) {
        console.error('❌ Signature rejected:', error);
        throw error;
    }
}
```

**Use Signature Before Actions:**
```javascript
async function uploadRecord() {
    // ... existing code ...
    
    // Require MetaMask signature before upload
    try {
        const consent = await signConsent('Upload Medical Record', {
            fileName: file.name,
            fileSize: file.size,
            recordType: type
        });
        
        console.log('✅ User signed consent');
        
        // Proceed with encryption and upload
        const encryptedPackage = await encryptionService.encryptFile(file);
        // ... rest of upload ...
        
    } catch (error) {
        window.DashboardCommon.showNotification('Signature required to proceed', 'error');
        return;
    }
}
```

**Verify Signature on Backend:**
```javascript
// Backend (Node.js)
const ethers = require('ethers');

function verifySignature(message, signature, expectedAddress) {
    try {
        const recoveredAddress = ethers.utils.verifyMessage(message, signature);
        return recoveredAddress.toLowerCase() === expectedAddress.toLowerCase();
    } catch (error) {
        return false;
    }
}
```

---

## 5. Permanent Data Storage

### ✅ Backend Database Setup

#### Option A: PostgreSQL (Recommended)

**Step 1: Install PostgreSQL**
```bash
# Install PostgreSQL
# https://www.postgresql.org/download/

# Or use Docker
docker run --name ehr-postgres -e POSTGRES_PASSWORD=yourpassword -p 5432:5432 -d postgres
```

**Step 2: Create Database Schema**
```sql
-- Create database
CREATE DATABASE ehr_system;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    ethereum_address VARCHAR(42) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL,
    full_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medical records table
CREATE TABLE medical_records (
    id SERIAL PRIMARY KEY,
    record_id VARCHAR(66) UNIQUE NOT NULL,
    patient_id INTEGER REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    record_type VARCHAR(50),
    description TEXT,
    ipfs_hash VARCHAR(100) NOT NULL,
    file_hash VARCHAR(64) NOT NULL,
    encryption_key TEXT NOT NULL,
    encryption_iv TEXT NOT NULL,
    tx_hash VARCHAR(66),
    block_number INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Access permissions table
CREATE TABLE access_permissions (
    id SERIAL PRIMARY KEY,
    record_id VARCHAR(66) NOT NULL,
    patient_id INTEGER REFERENCES users(id),
    accessor_id INTEGER REFERENCES users(id),
    granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    tx_hash VARCHAR(66)
);

-- Audit log table
CREATE TABLE audit_log (
    id SERIAL PRIMARY KEY,
    record_id VARCHAR(66),
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    description TEXT,
    tx_hash VARCHAR(66),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Access requests table
CREATE TABLE access_requests (
    id SERIAL PRIMARY KEY,
    record_id VARCHAR(66),
    requester_id INTEGER REFERENCES users(id),
    patient_id INTEGER REFERENCES users(id),
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP
);
```

**Step 3: Install Node.js Dependencies**
```bash
npm install express pg dotenv bcrypt jsonwebtoken cors
```

**Step 4: Create Backend API**
```javascript
// server.js
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// API Routes

// Add medical record
app.post('/api/records', async (req, res) => {
    const {
        recordId,
        patientId,
        title,
        recordType,
        description,
        ipfsHash,
        fileHash,
        encryptionKey,
        encryptionIv,
        txHash,
        blockNumber
    } = req.body;
    
    try {
        const result = await pool.query(
            `INSERT INTO medical_records 
            (record_id, patient_id, title, record_type, description, ipfs_hash, 
             file_hash, encryption_key, encryption_iv, tx_hash, block_number)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING *`,
            [recordId, patientId, title, recordType, description, ipfsHash, 
             fileHash, encryptionKey, encryptionIv, txHash, blockNumber]
        );
        
        res.json({ success: true, record: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get patient records
app.get('/api/records/patient/:patientId', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM medical_records WHERE patient_id = $1 ORDER BY created_at DESC',
            [req.params.patientId]
        );
        
        res.json({ success: true, records: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Grant access
app.post('/api/permissions/grant', async (req, res) => {
    const { recordId, patientId, accessorId, expiresAt, txHash } = req.body;
    
    try {
        const result = await pool.query(
            `INSERT INTO access_permissions 
            (record_id, patient_id, accessor_id, expires_at, tx_hash)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [recordId, patientId, accessorId, expiresAt, txHash]
        );
        
        res.json({ success: true, permission: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Add audit log
app.post('/api/audit', async (req, res) => {
    const { recordId, userId, action, description, txHash } = req.body;
    
    try {
        const result = await pool.query(
            `INSERT INTO audit_log (record_id, user_id, action, description, tx_hash)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [recordId, userId, action, description, txHash]
        );
        
        res.json({ success: true, log: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});
```

**Step 5: Environment Variables**
```bash
# .env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=ehr_system
DB_PASSWORD=yourpassword
DB_PORT=5432
PORT=3000
```

---

## 6. Backend API Calls

### ✅ Frontend API Service

**Create API Service:**
```javascript
// js/api-service.js
class APIService {
    constructor() {
        this.baseURL = 'http://localhost:3000/api';
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                }
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'API request failed');
            }
            
            return data;
        } catch (error) {
            console.error('❌ API Error:', error);
            throw error;
        }
    }

    // Medical Records
    async addRecord(recordData) {
        return await this.request('/records', {
            method: 'POST',
            body: JSON.stringify(recordData)
        });
    }

    async getPatientRecords(patientId) {
        return await this.request(`/records/patient/${patientId}`);
    }

    async getRecord(recordId) {
        return await this.request(`/records/${recordId}`);
    }

    // Permissions
    async grantAccess(permissionData) {
        return await this.request('/permissions/grant', {
            method: 'POST',
            body: JSON.stringify(permissionData)
        });
    }

    async revokeAccess(permissionId) {
        return await this.request(`/permissions/${permissionId}/revoke`, {
            method: 'PUT'
        });
    }

    async getPermissions(patientId) {
        return await this.request(`/permissions/patient/${patientId}`);
    }

    // Audit Log
    async addAuditLog(logData) {
        return await this.request('/audit', {
            method: 'POST',
            body: JSON.stringify(logData)
        });
    }

    async getAuditLog(patientId, filter = 'all') {
        return await this.request(`/audit/patient/${patientId}?filter=${filter}`);
    }

    // Access Requests
    async createAccessRequest(requestData) {
        return await this.request('/requests', {
            method: 'POST',
            body: JSON.stringify(requestData)
        });
    }

    async getAccessRequests(patientId) {
        return await this.request(`/requests/patient/${patientId}`);
    }

    async respondToRequest(requestId, action) {
        return await this.request(`/requests/${requestId}/${action}`, {
            method: 'PUT'
        });
    }
}

// Initialize
const apiService = new APIService();
```

---

## 7. Complete Integration Example

### ✅ Full Upload Flow with Everything Real

```javascript
// Complete real implementation in patient-dashboard.js

async function uploadRecord() {
    const title = document.getElementById('recordTitle').value;
    const type = document.getElementById('recordType').value;
    const date = document.getElementById('recordDate').value;
    const description = document.getElementById('recordDescription').value;
    const file = document.getElementById('recordFile').files[0];
    
    if (!file) {
        window.DashboardCommon.showNotification('Please select a file', 'error');
        return;
    }
    
    try {
        // ===== STEP 1: Get MetaMask Signature (REAL) =====
        window.DashboardCommon.showNotification('🔐 Requesting signature...', 'info');
        
        const consent = await signConsent('Upload Medical Record', {
            fileName: file.name,
            fileSize: file.size,
            recordType: type,
            title: title
        });
        
        console.log('✅ Signature obtained:', consent.signature);
        
        // ===== STEP 2: Encrypt File (REAL) =====
        window.DashboardCommon.showNotification('🔐 Encrypting with AES-128...', 'info');
        
        const encryptedPackage = await encryptionService.encryptFile(file);
        console.log('✅ File encrypted:', encryptedPackage.hash);
        
        // ===== STEP 3: Upload to IPFS (REAL) =====
        window.DashboardCommon.showNotification('📤 Uploading to IPFS...', 'info');
        
        const ipfsResult = await ipfsService.uploadEncryptedData(
            encryptedPackage.encryptedData,
            file.name
        );
        console.log('✅ IPFS hash:', ipfsResult.ipfsHash);
        
        // ===== STEP 4: Record on Blockchain (REAL) =====
        window.DashboardCommon.showNotification('⛓️ Recording on Ethereum...', 'info');
        
        const blockchainResult = await blockchainService.addRecord(
            ipfsResult.ipfsHash,
            encryptedPackage.hash
        );
        console.log('✅ Transaction hash:', blockchainResult.txHash);
        console.log('✅ Record ID:', blockchainResult.recordId);
        
        // ===== STEP 5: Store in Database (REAL) =====
        window.DashboardCommon.showNotification('💾 Saving to database...', 'info');
        
        const dbResult = await apiService.addRecord({
            recordId: blockchainResult.recordId,
            patientId: currentUser.id,
            title: title,
            recordType: type,
            description: description,
            ipfsHash: ipfsResult.ipfsHash,
            fileHash: encryptedPackage.hash,
            encryptionKey: encryptedPackage.key,
            encryptionIv: encryptedPackage.iv,
            txHash: blockchainResult.txHash,
            blockNumber: blockchainResult.blockNumber
        });
        console.log('✅ Saved to database:', dbResult.record.id);
        
        // ===== STEP 6: Add Audit Log (REAL) =====
        await apiService.addAuditLog({
            recordId: blockchainResult.recordId,
            userId: currentUser.id,
            action: 'UPLOAD',
            description: `Uploaded ${title}`,
            txHash: blockchainResult.txHash
        });
        
        // ===== SUCCESS =====
        window.DashboardCommon.showNotification('✅ Record uploaded successfully!', 'success');
        
        // Reload records from database
        await loadRecordsFromDatabase();
        
        // Reset form
        document.getElementById('uploadForm').reset();
        document.getElementById('fileInfo').style.display = 'none';
        
        // Switch to records view
        document.querySelector('.nav-item[data-section="records"]').click();
        
    } catch (error) {
        console.error('❌ Upload failed:', error);
        window.DashboardCommon.showNotification('Upload failed: ' + error.message, 'error');
    }
}

// Load records from database instead of mock data
async function loadRecordsFromDatabase() {
    try {
        const result = await apiService.getPatientRecords(currentUser.id);
        
        if (result.success) {
            // Update UI with real records
            displayRecords(result.records);
        }
    } catch (error) {
        console.error('❌ Failed to load records:', error);
    }
}

// Grant access with full integration
async function handleRequestAction(requestId, action) {
    if (action === 'approve') {
        const request = await apiService.getAccessRequests(currentUser.id);
        const requestData = request.requests.find(r => r.id === requestId);
        
        try {
            // 1. Get MetaMask signature
            const consent = await signConsent('Grant Access', {
                requester: requestData.requester_name,
                reason: requestData.reason
            });
            
            // 2. Grant on blockchain
            const blockchainResult = await blockchainService.grantAccess(
                requestData.record_id,
                requestData.requester_address,
                180 // days
            );
            
            // 3. Update database
            await apiService.grantAccess({
                recordId: requestData.record_id,
                patientId: currentUser.id,
                accessorId: requestData.requester_id,
                expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
                txHash: blockchainResult.txHash
            });
            
            // 4. Update request status
            await apiService.respondToRequest(requestId, 'approve');
            
            // 5. Add audit log
            await apiService.addAuditLog({
                recordId: requestData.record_id,
                userId: currentUser.id,
                action: 'GRANT_ACCESS',
                description: `Granted access to ${requestData.requester_name}`,
                txHash: blockchainResult.txHash
            });
            
            window.DashboardCommon.showNotification('✅ Access granted!', 'success');
            
            // Reload data
            await loadRequests();
            await loadPermissions();
            
        } catch (error) {
            window.DashboardCommon.showNotification('Failed: ' + error.message, 'error');
        }
    }
}
```

---

## 8. Configuration & Environment Setup

### ✅ Complete .env Configuration

```bash
# .env file

# Database
DB_USER=postgres
DB_HOST=localhost
DB_NAME=ehr_system
DB_PASSWORD=yourpassword
DB_PORT=5432

# Server
PORT=3000
NODE_ENV=development

# Blockchain
ETHEREUM_NETWORK=goerli
INFURA_PROJECT_ID=your_infura_project_id
CONTRACT_ADDRESS=0x...
PRIVATE_KEY=your_private_key_for_backend_operations

# IPFS
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRATION=24h

# CORS
ALLOWED_ORIGINS=http://localhost:8080,http://localhost:3000
```

### ✅ Frontend Configuration

```javascript
// js/config.js
const config = {
    // API
    apiBaseURL: process.env.NODE_ENV === 'production' 
        ? 'https://api.yourdomain.com' 
        : 'http://localhost:3000',
    
    // Blockchain
    contractAddress: '0x...', // Your deployed contract
    ethereumNetwork: 'goerli', // or 'mainnet'
    infuraId: 'your_infura_id',
    
    // IPFS
    ipfsGateway: 'https://gateway.pinata.cloud/ipfs/',
    
    // Features
    enableRealEncryption: true,
    enableBlockchain: true,
    enableIPFS: true,
    
    // MetaMask
    requiredNetwork: 5, // Goerli chainId
    
    // Timeouts
    transactionTimeout: 300000, // 5 minutes
    uploadTimeout: 120000 // 2 minutes
};

export default config;
```

---

## 9. Testing the Complete Integration

### ✅ Step-by-Step Testing Guide

**1. Start Backend Services:**
```bash
# Terminal 1: Start PostgreSQL
docker start ehr-postgres

# Terminal 2: Start Backend API
cd backend
npm start

# Terminal 3: Start Frontend
cd frontend
npm run dev
```

**2. Test Upload Flow:**
```javascript
// Open browser console and test each step

// Test 1: Check services
console.log('Encryption:', EncryptionService.isSupported());
console.log('MetaMask:', typeof window.ethereum !== 'undefined');

// Test 2: Initialize blockchain
await blockchainService.initialize();

// Test 3: Upload a file
// Use the UI to upload a file and watch console logs

// Expected output:
// ✅ Signature obtained
// ✅ File encrypted
// ✅ IPFS hash: QmXXXXX...
// ✅ Transaction hash: 0xXXXXX...
// ✅ Saved to database
```

**3. Verify on Blockchain:**
```bash
# Check transaction on Etherscan
https://goerli.etherscan.io/tx/YOUR_TX_HASH

# Or query contract directly
npx hardhat console --network goerli
> const contract = await ethers.getContractAt("EHRStorage", "CONTRACT_ADDRESS")
> await contract.records("RECORD_ID")
```

**4. Verify in Database:**
```sql
-- Connect to PostgreSQL
psql -U postgres -d ehr_system

-- Check records
SELECT * FROM medical_records ORDER BY created_at DESC LIMIT 5;

-- Check audit log
SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 10;
```

**5. Verify on IPFS:**
```bash
# Download file from IPFS
curl https://gateway.pinata.cloud/ipfs/YOUR_IPFS_HASH > encrypted_file.bin

# Check file size
ls -lh encrypted_file.bin
```

---

## 10. Deployment Checklist

### ✅ Production Deployment Steps

**Backend Deployment:**
- [ ] Set up production database (AWS RDS, DigitalOcean, etc.)
- [ ] Deploy backend to cloud (Heroku, AWS, DigitalOcean)
- [ ] Set environment variables
- [ ] Enable HTTPS/SSL
- [ ] Set up monitoring (PM2, New Relic)
- [ ] Configure CORS properly
- [ ] Set up backup system

**Smart Contract Deployment:**
- [ ] Audit smart contract code
- [ ] Deploy to testnet first (Goerli)
- [ ] Test thoroughly on testnet
- [ ] Deploy to mainnet
- [ ] Verify contract on Etherscan
- [ ] Document contract address

**Frontend Deployment:**
- [ ] Build production bundle
- [ ] Deploy to hosting (Vercel, Netlify, AWS S3)
- [ ] Update API endpoints
- [ ] Update contract addresses
- [ ] Enable HTTPS
- [ ] Configure CDN
- [ ] Test all features

**IPFS Setup:**
- [ ] Set up Pinata account (or self-hosted IPFS)
- [ ] Configure API keys
- [ ] Set up pinning service
- [ ] Configure gateway
- [ ] Test upload/download

**Security:**
- [ ] Enable rate limiting
- [ ] Set up WAF (Web Application Firewall)
- [ ] Implement API authentication
- [ ] Encrypt sensitive data
- [ ] Regular security audits
- [ ] Set up monitoring/alerts

---

## 11. Cost Estimates

### ✅ Monthly Operating Costs

**Blockchain (Ethereum Mainnet):**
- Transaction costs: ~$5-50 per transaction
- Estimate: $500-2000/month (depending on volume)

**IPFS Storage (Pinata):**
- Free tier: 1GB
- Pro: $20/month (100GB)
- Business: $100/month (1TB)

**Database (PostgreSQL):**
- DigitalOcean: $15-50/month
- AWS RDS: $30-200/month
- Self-hosted: $10-30/month

**Backend Hosting:**
- Heroku: $7-25/month
- DigitalOcean: $5-40/month
- AWS EC2: $10-100/month

**Total Estimated Cost:**
- Development/Testing: $50-100/month
- Production (Low volume): $200-500/month
- Production (High volume): $1000-3000/month

---

## 12. Troubleshooting Guide

### ✅ Common Issues & Solutions

**Issue: MetaMask not connecting**
```javascript
// Solution: Check network and request accounts
if (typeof window.ethereum === 'undefined') {
    alert('Please install MetaMask');
    return;
}

try {
    await window.ethereum.request({ method: 'eth_requestAccounts' });
} catch (error) {
    console.error('User rejected connection');
}
```

**Issue: Transaction fails**
```javascript
// Solution: Check gas limit and network
const gasLimit = await contract.estimateGas.addRecord(ipfsHash, fileHash);
const tx = await contract.addRecord(ipfsHash, fileHash, {
    gasLimit: gasLimit.mul(120).div(100) // Add 20% buffer
});
```

**Issue: IPFS upload timeout**
```javascript
// Solution: Implement retry logic
async function uploadWithRetry(file, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await ipfsService.uploadFile(file);
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            await new Promise(resolve => setTimeout(resolve, 2000 * (i + 1)));
        }
    }
}
```

**Issue: Database connection fails**
```javascript
// Solution: Implement connection pooling and retry
const pool = new Pool({
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
    console.error('Unexpected database error:', err);
});
```

---

## 13. Summary & Next Steps

### ✅ What You've Learned

1. **IPFS Integration** - Upload encrypted files to decentralized storage
2. **Smart Contracts** - Deploy and interact with Ethereum contracts
3. **MetaMask** - Require signatures for user consent
4. **Database** - Store metadata permanently
5. **Backend API** - Create RESTful endpoints
6. **Full Integration** - Connect all pieces together

### ✅ Implementation Priority

**Phase 1 (Essential):**
1. ✅ Real encryption (DONE)
2. Backend API with database
3. IPFS integration

**Phase 2 (Important):**
4. Smart contract deployment
5. Blockchain integration
6. MetaMask signatures

**Phase 3 (Enhancement):**
7. Production deployment
8. Monitoring & analytics
9. Performance optimization

### ✅ Resources

**Documentation:**
- Ethereum: https://ethereum.org/developers
- IPFS: https://docs.ipfs.tech
- Ethers.js: https://docs.ethers.org
- Hardhat: https://hardhat.org/docs
- PostgreSQL: https://www.postgresql.org/docs

**Tools:**
- Remix IDE: https://remix.ethereum.org
- Etherscan: https://etherscan.io
- Pinata: https://pinata.cloud
- Infura: https://infura.io
- MetaMask: https://metamask.io

**Communities:**
- Ethereum Stack Exchange
- IPFS Forums
- Reddit: r/ethereum, r/ethdev
- Discord: Ethereum, IPFS

---

## 🎉 Conclusion

You now have a **complete roadmap** to transform your simulated features into a fully functional blockchain-based EHR system!

**Current Status:**
- ✅ Real AES-128 encryption working
- ✅ Complete frontend implementation
- ✅ Clear integration points

**Next Steps:**
1. Choose your deployment strategy (testnet vs mainnet)
2. Set up backend infrastructure
3. Deploy smart contracts
4. Integrate IPFS
5. Connect everything together
6. Test thoroughly
7. Deploy to production

**Remember:**
- Start with testnet (Goerli) before mainnet
- Test each component individually
- Implement error handling everywhere
- Monitor costs on mainnet
- Keep security as top priority

Good luck with your implementation! 🚀

---

*Last Updated: 2024*  
*Guide Version: 1.0*  
*Status: Complete*
