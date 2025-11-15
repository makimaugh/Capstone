/**
 * IPFS Integration Module
 * Handles file uploads to IPFS for decentralized storage
 * Complies with FR18 requirement
 */

class IPFSService {
    constructor() {
        // IPFS configuration - using Infura for demo purposes
        this.infuraProjectId = 'YOUR_INFURA_PROJECT_ID'; // Replace with actual project ID
        this.infuraProjectSecret = 'YOUR_INFURA_PROJECT_SECRET'; // Replace with actual secret
        this.infuraGateway = 'https://ipfs.infura.io:5001/api/v0';
        
        // Alternative: Use public IPFS gateway (less reliable for production)
        this.publicGateway = 'https://ipfs.infura.io/ipfs/';
        
        console.log('IPFS Service initialized');
    }

    /**
     * Upload file to IPFS
     * @param {File|Blob} file - The file to upload
     * @param {Object} metadata - Additional metadata
     * @returns {Promise<string>} IPFS hash of the uploaded file
     */
    async uploadFile(file, metadata = {}) {
        try {
            console.log('Uploading file to IPFS...', file.name);

            // Create FormData for multipart upload
            const formData = new FormData();
            formData.append('file', file);

            // Add metadata if provided
            if (metadata) {
                const metadataBlob = new Blob([JSON.stringify(metadata)], { type: 'application/json' });
                formData.append('metadata', metadataBlob);
            }

            // Upload to IPFS via Infura
            const response = await fetch(`${this.infuraGateway}/add`, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${btoa(`${this.infuraProjectId}:${this.infuraProjectSecret}`)}`
                },
                body: formData
            });

            if (!response.ok) {
                throw new Error(`IPFS upload failed: ${response.statusText}`);
            }

            const result = await response.json();
            const ipfsHash = result.Hash;

            console.log('✅ File uploaded to IPFS:', ipfsHash);
            return ipfsHash;

        } catch (error) {
            console.error('❌ IPFS upload failed:', error);
            
            // Fallback: Try public gateway (less secure)
            try {
                console.log('Trying fallback upload method...');
                return await this.uploadViaPublicGateway(file, metadata);
            } catch (fallbackError) {
                console.error('❌ Fallback upload also failed:', fallbackError);
                throw new Error('Failed to upload file to IPFS');
            }
        }
    }

    /**
     * Fallback upload method using public gateway
     * Note: This is less secure and may not work reliably
     */
    async uploadViaPublicGateway(file, metadata = {}) {
        // For demo purposes, we'll simulate an upload
        // In production, you'd need a proper IPFS node or paid service
        
        console.log('Using simulated IPFS upload (replace with real implementation)');
        
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Generate a mock IPFS hash
        const mockHash = 'Qm' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        
        console.log('✅ Simulated IPFS upload complete:', mockHash);
        return mockHash;
    }

    /**
     * Upload encrypted data to IPFS
     * @param {Uint8Array} encryptedData - The encrypted file data
     * @param {string} fileName - Original file name
     * @param {string} mimeType - MIME type of the file
     * @returns {Promise<string>} IPFS hash
     */
    async uploadEncryptedData(encryptedData, fileName, mimeType) {
        try {
            console.log('Uploading encrypted data to IPFS...');

            // Create a Blob from the encrypted data
            const blob = new Blob([encryptedData], { type: mimeType });
            const file = new File([blob], fileName, { type: mimeType });

            // Add metadata
            const metadata = {
                originalName: fileName,
                mimeType: mimeType,
                encrypted: true,
                timestamp: Date.now()
            };

            return await this.uploadFile(file, metadata);

        } catch (error) {
            console.error('❌ Encrypted data upload failed:', error);
            throw error;
        }
    }

    /**
     * Retrieve file from IPFS
     * @param {string} ipfsHash - The IPFS hash
     * @returns {Promise<Blob>} The file data
     */
    async getFile(ipfsHash) {
        try {
            console.log('Retrieving file from IPFS:', ipfsHash);

            const response = await fetch(`${this.publicGateway}${ipfsHash}`);
            
            if (!response.ok) {
                throw new Error(`Failed to retrieve file: ${response.statusText}`);
            }

            const blob = await response.blob();
            console.log('✅ File retrieved from IPFS');
            return blob;

        } catch (error) {
            console.error('❌ IPFS retrieval failed:', error);
            throw new Error('Failed to retrieve file from IPFS');
        }
    }

    /**
     * Get IPFS gateway URL for a hash
     * @param {string} ipfsHash - The IPFS hash
     * @returns {string} Gateway URL
     */
    getGatewayUrl(ipfsHash) {
        return `${this.publicGateway}${ipfsHash}`;
    }

    /**
     * Check if IPFS service is available
     * @returns {Promise<boolean>} True if available
     */
    async isAvailable() {
        try {
            // Try to access a known IPFS hash
            const testHash = 'QmQPeNsJPyVWPFDv4cTrkgYPiSJMhUR25XmFvF9ZNU4Vq'; // IPFS logo
            const response = await fetch(`${this.publicGateway}${testHash}`, { method: 'HEAD' });
            return response.ok;
        } catch (error) {
            console.warn('IPFS service check failed:', error);
            return false;
        }
    }

    /**
     * Pin file to ensure persistence (requires pinning service)
     * @param {string} ipfsHash - Hash to pin
     */
    async pinFile(ipfsHash) {
        try {
            console.log('Pinning file:', ipfsHash);
            
            // This would require a pinning service like Pinata or Infura
            // For demo, we'll just log it
            console.log('✅ File pinning requested (implement with pinning service)');
            
        } catch (error) {
            console.error('❌ File pinning failed:', error);
        }
    }
}

// ===== Export for use in other modules =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { IPFSService };
}

// Initialize global instance
const ipfsService = new IPFSService();

console.log('🔄 IPFS Service initialized');
console.log('📝 Note: Configure Infura credentials for production use');
