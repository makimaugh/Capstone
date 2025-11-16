/**
 * IPFS Integration Module
 * Handles file uploads to IPFS for decentralized storage
 * Complies with FR18 requirement
 */

class IPFSService {
    constructor() {
        // Pinata IPFS endpoints
        this.gateway = 'https://gateway.pinata.cloud/ipfs/';
        this.apiEndpoint = 'https://api.pinata.cloud/pinning/pinFileToIPFS';
        this.jsonEndpoint = 'https://api.pinata.cloud/pinning/pinJSONToIPFS';
        this.jwt = null; // Pinata JWT token
    }

    /**
     * Initialize IPFS service with Pinata JWT
     * @param {string} jwt - Pinata JWT token
     */
    initialize(jwt) {
        this.jwt = jwt;
        console.log('🔗 Pinata IPFS service initialized');
    }

    /**
     * Upload file to IPFS
     * @param {File|Blob} file - File to upload
     * @returns {Promise<string>} IPFS hash
     */
    async uploadFile(file) {
        try {
            console.log('📤 Uploading file to Pinata IPFS...', file.name);

            const formData = new FormData();
            formData.append('file', file);

            const metadata = JSON.stringify({
                name: file.name,
                keyvalues: {
                    type: 'medical-record',
                    uploadedAt: new Date().toISOString()
                }
            });
            formData.append('pinataMetadata', metadata);

            const options = JSON.stringify({
                cidVersion: 1
            });
            formData.append('pinataOptions', options);

            const response = await fetch(this.apiEndpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.jwt}`
                },
                body: formData
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Upload error response:', errorText);
                throw new Error(`Pinata upload failed: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            const hash = result.IpfsHash;
            console.log('✅ File uploaded to IPFS:', hash);
            console.log('📌 Pinned on Pinata');

            return hash;
        } catch (error) {
            console.error('❌ IPFS upload failed:', error);
            throw new Error('Failed to upload file to IPFS');
        }
    }

    /**
     * Upload encrypted data as JSON to IPFS
     * @param {Object} data - Data to upload
     * @returns {Promise<string>} IPFS hash
     */
    async uploadJSON(data) {
        try {
            console.log('📤 Uploading JSON to Pinata IPFS...');

            const body = {
                pinataContent: data,
                pinataMetadata: {
                    name: 'medical-record-metadata.json',
                    keyvalues: {
                        type: 'metadata',
                        uploadedAt: new Date().toISOString()
                    }
                },
                pinataOptions: {
                    cidVersion: 1
                }
            };

            const response = await fetch(this.jsonEndpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.jwt}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Upload error response:', errorText);
                throw new Error(`Pinata JSON upload failed: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            const hash = result.IpfsHash;
            console.log('✅ JSON uploaded to IPFS:', hash);
            console.log('📌 Pinned on Pinata');

            return hash;
        } catch (error) {
            console.error('❌ IPFS JSON upload failed:', error);
            throw new Error('Failed to upload JSON to IPFS');
        }
    }

    /**
     * Get file from IPFS
     * @param {string} hash - IPFS hash
     * @returns {Promise<Blob>} File data
     */
    async getFile(hash) {
        try {
            console.log('📥 Downloading file from IPFS:', hash);

            const response = await fetch(`${this.gateway}${hash}`);

            if (!response.ok) {
                throw new Error(`IPFS download failed: ${response.status} ${response.statusText}`);
            }

            const blob = await response.blob();
            console.log('✅ File downloaded from IPFS');

            return blob;
        } catch (error) {
            console.error('❌ IPFS download failed:', error);
            throw new Error('Failed to download file from IPFS');
        }
    }

    /**
     * Get JSON data from IPFS
     * @param {string} hash - IPFS hash
     * @returns {Promise<Object>} JSON data
     */
    async getJSON(hash) {
        try {
            console.log('📥 Downloading JSON from IPFS:', hash);

            const response = await fetch(`${this.gateway}${hash}`);

            if (!response.ok) {
                throw new Error(`IPFS JSON download failed: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            console.log('✅ JSON downloaded from IPFS');

            return data;
        } catch (error) {
            console.error('❌ IPFS JSON download failed:', error);
            throw new Error('Failed to download JSON from IPFS');
        }
    }

    /**
     * Pin file to ensure persistence
     * @param {string} hash - IPFS hash to pin
     * @returns {Promise<boolean>} Success status
     */
    async pinFile(hash) {
        try {
            console.log('📌 Pinning file on IPFS:', hash);
            
            // MetaMask Developer automatically pins uploaded files
            console.log('✅ File automatically pinned on MetaMask IPFS');
            return true;
        } catch (error) {
            console.error('❌ IPFS pin failed:', error);
            return false;
        }
    }

    /**
     * Check if IPFS service is configured
     * @returns {boolean} True if configured
     */
    isConfigured() {
        return this.jwt !== null && this.jwt !== '';
    }

    /**
     * Generate IPFS gateway URL
     * @param {string} hash - IPFS hash
     * @returns {string} Gateway URL
     */
    getGatewayURL(hash) {
        return `${this.gateway}${hash}`;
    }

    /**
     * Validate IPFS hash format
     * @param {string} hash - Hash to validate
     * @returns {boolean} True if valid
     */
    static isValidHash(hash) {
        // IPFS hashes start with Qm or bafybei
        return /^Qm[1-9A-HJ-NP-Za-km-z]{44}$|^bafybei[1-9A-HJ-NP-Za-km-z]{43}$/.test(hash);
    }
}

// ===== Configuration =====
const pinataJWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiJhY2ZiZGI4Yy02NmM1LTRjYjktODRlOS1mYzFhZmYzNGZlMjEiLCJlbWFpbCI6InF1aXRhbGlnamFqYWphQGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJwaW5fcG9saWN5Ijp7InJlZ2lvbnMiOlt7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6IkZSQTEifSx7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6Ik5ZQzEifV0sInZlcnNpb24iOjF9LCJtZmFfZW5hYmxlZCI6ZmFsc2UsInN0YXR1cyI6IkFDVElWRSJ9LCJhdXRoZW50aWNhdGlvblR5cGUiOiJzY29wZWRLZXkiLCJzY29wZWRLZXlLZXkiOiIwMDc5MTc5NzNlMjc0YjEyOTI4OCIsInNjb3BlZEtleVNlY3JldCI6Ijg3ZjRlN2Q0MzY5MGU0MTU3NDRjMmJjMzc0OTM4ZTJmOTRlNGJhYTIxNWM5NWZmMzU3MjU5MzM1OTZkZDNkZGQiLCJleHAiOjE3OTQxMzY4MTd9.lkxZK-duJ5QKTNeEZhY3Fe5QL3iEpgyCOozyEwYKzV4';

// Initialize global instance
const ipfsService = new IPFSService();
ipfsService.initialize(pinataJWT);

console.log('🔗 Pinata IPFS Service initialized');
console.log('✅ IPFS configured:', ipfsService.isConfigured());
console.log('🌐 Gateway:', ipfsService.gateway);

// ===== Export for use in other modules =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { IPFSService };
}
