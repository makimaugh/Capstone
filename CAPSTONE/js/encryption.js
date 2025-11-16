/**
 * AES-128 Encryption Module
 * Implements real encryption/decryption using Web Crypto API
 * Complies with FR19 and FR20 requirements
 */

class EncryptionService {
    constructor() {
        this.algorithm = 'AES-GCM';
        this.keyLength = 128; // AES-128
        this.ivLength = 12; // 96 bits for GCM
    }

    /**
     * Generate a new AES-128 encryption key
     * FR20: Automatically create a new AES key for each record
     * @returns {Promise<CryptoKey>} Generated encryption key
     */
    async generateKey() {
        try {
            const key = await window.crypto.subtle.generateKey(
                {
                    name: this.algorithm,
                    length: this.keyLength
                },
                true, // extractable
                ['encrypt', 'decrypt']
            );
            
            console.log('✅ New AES-128 encryption key generated');
            return key;
        } catch (error) {
            console.error('❌ Key generation failed:', error);
            throw new Error('Failed to generate encryption key');
        }
    }

    /**
     * Export key to base64 string for storage
     * @param {CryptoKey} key - The key to export
     * @returns {Promise<string>} Base64 encoded key
     */
    async exportKey(key) {
        try {
            const exported = await window.crypto.subtle.exportKey('raw', key);
            const exportedKeyBuffer = new Uint8Array(exported);
            const base64Key = this.arrayBufferToBase64(exportedKeyBuffer);
            return base64Key;
        } catch (error) {
            console.error('❌ Key export failed:', error);
            throw new Error('Failed to export key');
        }
    }

    /**
     * Import key from base64 string
     * @param {string} base64Key - Base64 encoded key
     * @returns {Promise<CryptoKey>} Imported key
     */
    async importKey(base64Key) {
        try {
            const keyBuffer = this.base64ToArrayBuffer(base64Key);
            const key = await window.crypto.subtle.importKey(
                'raw',
                keyBuffer,
                {
                    name: this.algorithm,
                    length: this.keyLength
                },
                true,
                ['encrypt', 'decrypt']
            );
            return key;
        } catch (error) {
            console.error('❌ Key import failed:', error);
            throw new Error('Failed to import key');
        }
    }

    /**
     * Encrypt file data using AES-128-GCM
     * FR19: All health records must be encrypted using AES-128
     * @param {File|ArrayBuffer} data - Data to encrypt
     * @param {CryptoKey} key - Encryption key
     * @returns {Promise<Object>} Encrypted data with IV
     */
    async encryptData(data, key) {
        try {
            // Convert File to ArrayBuffer if needed
            let dataBuffer;
            if (data instanceof File) {
                dataBuffer = await this.fileToArrayBuffer(data);
            } else {
                dataBuffer = data;
            }

            // Generate random IV (Initialization Vector)
            const iv = window.crypto.getRandomValues(new Uint8Array(this.ivLength));

            // Encrypt the data
            const encryptedBuffer = await window.crypto.subtle.encrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                dataBuffer
            );

            // Convert to base64 for storage
            const encryptedData = this.arrayBufferToBase64(new Uint8Array(encryptedBuffer));
            const ivBase64 = this.arrayBufferToBase64(iv);

            console.log('✅ Data encrypted with AES-128-GCM');
            
            return {
                encryptedData: encryptedData,
                iv: ivBase64,
                algorithm: 'AES-128-GCM',
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error('❌ Encryption failed:', error);
            throw new Error('Failed to encrypt data');
        }
    }

    /**
     * Decrypt data using AES-128-GCM
     * @param {string} encryptedData - Base64 encoded encrypted data
     * @param {string} ivBase64 - Base64 encoded IV
     * @param {CryptoKey} key - Decryption key
     * @returns {Promise<ArrayBuffer>} Decrypted data
     */
    async decryptData(encryptedData, ivBase64, key) {
        try {
            // Convert from base64
            const encryptedBuffer = this.base64ToArrayBuffer(encryptedData);
            const iv = this.base64ToArrayBuffer(ivBase64);

            // Decrypt the data
            const decryptedBuffer = await window.crypto.subtle.decrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                encryptedBuffer
            );

            console.log('✅ Data decrypted successfully');
            return decryptedBuffer;
        } catch (error) {
            console.error('❌ Decryption failed:', error);
            throw new Error('Failed to decrypt data - invalid key or corrupted data');
        }
    }

    /**
     * Encrypt a file and return encrypted package
     * @param {File} file - File to encrypt
     * @returns {Promise<Object>} Encrypted file package with metadata
     */
    async encryptFile(file) {
        try {
            // Generate new key for this file (FR20)
            const key = await this.generateKey();
            
            // Export key for storage
            const exportedKey = await this.exportKey(key);
            
            // Encrypt file data
            const encrypted = await this.encryptData(file, key);
            
            // Generate file hash for integrity
            const fileHash = await this.generateFileHash(file);
            
            return {
                fileName: file.name,
                fileType: file.type,
                fileSize: file.size,
                encryptedData: encrypted.encryptedData,
                iv: encrypted.iv,
                key: exportedKey,
                algorithm: encrypted.algorithm,
                hash: fileHash,
                timestamp: encrypted.timestamp,
                encrypted: true
            };
        } catch (error) {
            console.error('❌ File encryption failed:', error);
            throw error;
        }
    }

    /**
     * Decrypt a file package
     * @param {Object} encryptedPackage - Encrypted file package
     * @returns {Promise<Blob>} Decrypted file as Blob
     */
    async decryptFile(encryptedPackage) {
        try {
            // Import the key
            const key = await this.importKey(encryptedPackage.key);
            
            // Decrypt the data
            const decryptedBuffer = await this.decryptData(
                encryptedPackage.encryptedData,
                encryptedPackage.iv,
                key
            );
            
            // Create Blob from decrypted data
            const blob = new Blob([decryptedBuffer], { type: encryptedPackage.fileType });
            
            return blob;
        } catch (error) {
            console.error('❌ File decryption failed:', error);
            throw error;
        }
    }

    /**
     * Generate SHA-256 hash of file for integrity verification
     * @param {File} file - File to hash
     * @returns {Promise<string>} Hex encoded hash
     */
    async generateFileHash(file) {
        try {
            const buffer = await this.fileToArrayBuffer(file);
            const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            return hashHex;
        } catch (error) {
            console.error('❌ Hash generation failed:', error);
            throw new Error('Failed to generate file hash');
        }
    }

    /**
     * Verify file integrity using hash
     * @param {File} file - File to verify
     * @param {string} expectedHash - Expected hash value
     * @returns {Promise<boolean>} True if hash matches
     */
    async verifyFileIntegrity(file, expectedHash) {
        try {
            const actualHash = await this.generateFileHash(file);
            return actualHash === expectedHash;
        } catch (error) {
            console.error('❌ Integrity verification failed:', error);
            return false;
        }
    }

    // ===== Helper Methods =====

    /**
     * Convert File to ArrayBuffer
     */
    fileToArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    /**
     * Convert ArrayBuffer to Base64
     */
    arrayBufferToBase64(buffer) {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    }

    /**
     * Convert Base64 to ArrayBuffer
     */
    base64ToArrayBuffer(base64) {
        const binaryString = window.atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    }

    /**
     * Generate random encryption key ID
     */
    generateKeyId() {
        const array = new Uint8Array(16);
        window.crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    /**
     * Check if Web Crypto API is available
     */
    static isSupported() {
        return window.crypto && window.crypto.subtle;
    }
}

// ===== IndexedDB Storage for Encrypted Files =====

class EncryptedStorage {
    constructor() {
        this.dbName = 'EHR_EncryptedStorage';
        this.storeName = 'encryptedFiles';
        this.version = 1;
        this.db = null;
    }

    /**
     * Initialize IndexedDB
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    const objectStore = db.createObjectStore(this.storeName, { keyPath: 'id', autoIncrement: true });
                    objectStore.createIndex('fileName', 'fileName', { unique: false });
                    objectStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
            };
        });
    }

    /**
     * Store encrypted file
     */
    async storeEncryptedFile(encryptedPackage) {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.add(encryptedPackage);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Retrieve encrypted file
     */
    async getEncryptedFile(id) {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.get(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get all encrypted files
     */
    async getAllEncryptedFiles() {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Delete encrypted file
     */
    async deleteEncryptedFile(id) {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
}

// ===== Export for use in other modules =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EncryptionService, EncryptedStorage };
}

// Initialize global instances
const encryptionService = new EncryptionService();
const encryptedStorage = new EncryptedStorage();

console.log('🔐 AES-128 Encryption Service initialized');
console.log('✅ Web Crypto API supported:', EncryptionService.isSupported());
