/**
 * Blockchain Simulation Module
 * Simulates blockchain functionality using localStorage
 * For demo purposes - mimics smart contract behavior
 */

class BlockchainService {
    constructor() {
        this.storageKey = 'ehr_blockchain_data';
        this.contractAddress = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb';
        this.initialized = false;
    }

    /**
     * Initialize blockchain service
     */
    async initialize() {
        if (this.initialized) return;
        
        // Load blockchain data from localStorage
        const data = this.getBlockchainData();
        if (!data) {
            // Initialize with empty blockchain
            this.saveBlockchainData({
                records: [],
                accessRequests: [],
                permissions: [],
                auditLogs: [],
                users: {}
            });
        }
        
        this.initialized = true;
        console.log('⛓️ Blockchain service initialized');
        console.log('📍 Contract Address:', this.contractAddress);
    }

    /**
     * Get blockchain data from localStorage
     */
    getBlockchainData() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('❌ Failed to load blockchain data:', error);
            return null;
        }
    }

    /**
     * Save blockchain data to localStorage
     */
    saveBlockchainData(data) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            console.log('✅ Blockchain data saved');
        } catch (error) {
            console.error('❌ Failed to save blockchain data:', error);
        }
    }

    /**
     * Store record on blockchain
     * @param {Object} record - Record data
     * @returns {Promise<string>} Transaction hash
     */
    async storeRecord(record) {
        await this.initialize();
        
        const data = this.getBlockchainData();
        const txHash = this.generateTxHash();
        
        const blockchainRecord = {
            id: record.id,
            owner: record.owner || sessionStorage.getItem('userEmail') || 'patient@test.com',
            ipfsHash: record.ipfsHash,
            metadataHash: record.metadataHash,
            title: record.title,
            type: record.type,
            date: record.date,
            encrypted: true,
            timestamp: new Date().toISOString(),
            txHash: txHash,
            blockNumber: data.records.length + 1
        };
        
        data.records.push(blockchainRecord);
        
        // Add audit log
        data.auditLogs.push({
            action: 'RECORD_STORED',
            actor: blockchainRecord.owner,
            recordId: record.id,
            details: `Record "${record.title}" stored on blockchain`,
            timestamp: new Date().toISOString(),
            txHash: txHash
        });
        
        this.saveBlockchainData(data);
        
        console.log('⛓️ Record stored on blockchain:', txHash);
        return txHash;
    }

    /**
     * Request access to a record
     * @param {Object} request - Access request data
     * @returns {Promise<string>} Request ID
     */
    async requestAccess(request) {
        await this.initialize();
        
        const data = this.getBlockchainData();
        const requestId = this.generateRequestId();
        const txHash = this.generateTxHash();
        
        const accessRequest = {
            id: requestId,
            requester: request.requester,
            requesterRole: request.requesterRole,
            patient: request.patient,
            recordId: request.recordId,
            reason: request.reason,
            status: 'pending',
            timestamp: new Date().toISOString(),
            txHash: txHash
        };
        
        data.accessRequests.push(accessRequest);
        
        // Add audit log
        data.auditLogs.push({
            action: 'ACCESS_REQUESTED',
            actor: request.requester,
            recordId: request.recordId,
            details: `Access requested by ${request.requester}`,
            timestamp: new Date().toISOString(),
            txHash: txHash
        });
        
        this.saveBlockchainData(data);
        
        console.log('⛓️ Access requested on blockchain:', requestId);
        return requestId;
    }

    /**
     * Grant access to a record
     * @param {string} requestId - Request ID
     * @returns {Promise<string>} Transaction hash
     */
    async grantAccess(requestId) {
        await this.initialize();
        
        const data = this.getBlockchainData();
        const request = data.accessRequests.find(r => r.id === requestId);
        
        if (!request) {
            throw new Error('Request not found');
        }
        
        const txHash = this.generateTxHash();
        
        // Update request status
        request.status = 'approved';
        request.approvedAt = new Date().toISOString();
        request.approveTxHash = txHash;
        
        // Add permission
        data.permissions.push({
            patient: request.patient,
            user: request.requester,
            recordId: request.recordId,
            grantedAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(), // 6 months
            status: 'active',
            txHash: txHash
        });
        
        // Add audit log
        data.auditLogs.push({
            action: 'ACCESS_GRANTED',
            actor: request.patient,
            recordId: request.recordId,
            details: `Access granted to ${request.requester}`,
            timestamp: new Date().toISOString(),
            txHash: txHash
        });
        
        this.saveBlockchainData(data);
        
        console.log('⛓️ Access granted on blockchain:', txHash);
        return txHash;
    }

    /**
     * Revoke access to a record
     * @param {string} patient - Patient address
     * @param {string} user - User address
     * @param {string} recordId - Record ID
     * @returns {Promise<string>} Transaction hash
     */
    async revokeAccess(patient, user, recordId) {
        await this.initialize();
        
        const data = this.getBlockchainData();
        const permission = data.permissions.find(
            p => p.patient === patient && p.user === user && p.recordId === recordId
        );
        
        if (!permission) {
            throw new Error('Permission not found');
        }
        
        const txHash = this.generateTxHash();
        
        // Update permission status
        permission.status = 'revoked';
        permission.revokedAt = new Date().toISOString();
        permission.revokeTxHash = txHash;
        
        // Add audit log
        data.auditLogs.push({
            action: 'ACCESS_REVOKED',
            actor: patient,
            recordId: recordId,
            details: `Access revoked from ${user}`,
            timestamp: new Date().toISOString(),
            txHash: txHash
        });
        
        this.saveBlockchainData(data);
        
        console.log('⛓️ Access revoked on blockchain:', txHash);
        return txHash;
    }

    /**
     * Delete record (soft delete - mark as deleted but retain for audit)
     * @param {string} recordId - Record ID
     * @param {Object} deletionInfo - Deletion information
     * @returns {Promise<string>} Transaction hash
     */
    async deleteRecord(recordId, deletionInfo) {
        await this.initialize();
        
        const data = this.getBlockchainData();
        const record = data.records.find(r => r.id === recordId);
        
        if (!record) {
            throw new Error('Record not found');
        }
        
        const txHash = this.generateTxHash();
        
        // Soft delete - mark as deleted but keep for audit trail
        record.deleted = true;
        record.deletedAt = new Date().toISOString();
        record.deletedBy = deletionInfo.deletedBy;
        record.deletionReason = deletionInfo.reason;
        record.deletionTxHash = txHash;
        
        // Add audit log
        data.auditLogs.push({
            action: 'RECORD_DELETED',
            actor: deletionInfo.deletedBy,
            recordId: recordId,
            details: `Record "${deletionInfo.recordTitle}" deleted (soft delete - retained for audit). IPFS: ${deletionInfo.ipfsHash}`,
            timestamp: new Date().toISOString(),
            txHash: txHash,
            metadata: {
                recordTitle: deletionInfo.recordTitle,
                ipfsHash: deletionInfo.ipfsHash,
                reason: deletionInfo.reason,
                retainedForAudit: true
            }
        });
        
        this.saveBlockchainData(data);
        
        console.log('⛓️ Record soft-deleted on blockchain:', txHash);
        console.log('📋 Record retained for audit trail');
        return txHash;
    }

    /**
     * Get all records from blockchain
     * @returns {Array} Records
     */
    async getAllRecords() {
        await this.initialize();
        const data = this.getBlockchainData();
        return data.records || [];
    }

    /**
     * Get records by owner
     * @param {string} owner - Owner address
     * @returns {Array} Records
     */
    async getRecordsByOwner(owner) {
        await this.initialize();
        const data = this.getBlockchainData();
        return data.records.filter(r => r.owner === owner);
    }

    /**
     * Get accessible records for a user
     * @param {string} user - User address
     * @returns {Array} Records
     */
    async getAccessibleRecords(user) {
        await this.initialize();
        const data = this.getBlockchainData();
        
        // Get records where user has permission
        const permissions = data.permissions.filter(
            p => p.user === user && p.status === 'active'
        );
        
        const accessibleRecords = [];
        for (const permission of permissions) {
            const record = data.records.find(r => r.id === permission.recordId);
            if (record) {
                accessibleRecords.push({
                    ...record,
                    permissionGrantedAt: permission.grantedAt,
                    permissionExpiresAt: permission.expiresAt
                });
            }
        }
        
        return accessibleRecords;
    }

    /**
     * Get access requests for a patient
     * @param {string} patient - Patient address
     * @returns {Array} Access requests
     */
    async getAccessRequests(patient) {
        await this.initialize();
        const data = this.getBlockchainData();
        return data.accessRequests.filter(r => r.patient === patient);
    }

    /**
     * Get pending access requests for a patient
     * @param {string} patient - Patient address
     * @returns {Array} Pending requests
     */
    async getPendingRequests(patient) {
        await this.initialize();
        const data = this.getBlockchainData();
        return data.accessRequests.filter(
            r => r.patient === patient && r.status === 'pending'
        );
    }

    /**
     * Get audit logs
     * @param {Object} filter - Filter options
     * @returns {Array} Audit logs
     */
    async getAuditLogs(filter = {}) {
        await this.initialize();
        const data = this.getBlockchainData();
        let logs = data.auditLogs || [];
        
        if (filter.actor) {
            logs = logs.filter(l => l.actor === filter.actor);
        }
        
        if (filter.action) {
            logs = logs.filter(l => l.action === filter.action);
        }
        
        if (filter.recordId) {
            logs = logs.filter(l => l.recordId === filter.recordId);
        }
        
        return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    /**
     * Check if user has access to a record
     * @param {string} user - User address
     * @param {string} recordId - Record ID
     * @returns {boolean} Has access
     */
    async hasAccess(user, recordId) {
        await this.initialize();
        const data = this.getBlockchainData();
        
        // Check if user is the owner
        const record = data.records.find(r => r.id === recordId);
        if (record && record.owner === user) {
            return true;
        }
        
        // Check if user has permission
        const permission = data.permissions.find(
            p => p.user === user && p.recordId === recordId && p.status === 'active'
        );
        
        return !!permission;
    }

    /**
     * Generate transaction hash
     */
    generateTxHash() {
        return '0x' + Array.from({length: 64}, () => 
            Math.floor(Math.random() * 16).toString(16)
        ).join('');
    }

    /**
     * Generate request ID
     */
    generateRequestId() {
        return 'req_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
    }

    /**
     * Get blockchain statistics
     */
    async getStats() {
        await this.initialize();
        const data = this.getBlockchainData();
        
        return {
            totalRecords: data.records.length,
            totalRequests: data.accessRequests.length,
            totalPermissions: data.permissions.length,
            totalAuditLogs: data.auditLogs.length,
            activePermissions: data.permissions.filter(p => p.status === 'active').length,
            pendingRequests: data.accessRequests.filter(r => r.status === 'pending').length
        };
    }
}

// Initialize global instance
const blockchainService = new BlockchainService();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BlockchainService };
}

console.log('⛓️ Blockchain Service loaded');
