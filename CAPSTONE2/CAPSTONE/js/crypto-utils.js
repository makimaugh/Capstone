/**
 * Crypto Utilities for Password Hashing
 * Uses Web Crypto API for secure password hashing
 */

class CryptoUtils {
    /**
     * Hash a password using PBKDF2
     * @param {string} password - Plain text password
     * @returns {Promise<string>} Hashed password (base64)
     */
    static async hashPassword(password) {
        try {
            // Convert password to ArrayBuffer
            const encoder = new TextEncoder();
            const data = encoder.encode(password);
            
            // Generate a random salt
            const salt = window.crypto.getRandomValues(new Uint8Array(16));
            
            // Import password as key
            const key = await window.crypto.subtle.importKey(
                'raw',
                data,
                { name: 'PBKDF2' },
                false,
                ['deriveBits']
            );
            
            // Derive bits using PBKDF2
            const derivedBits = await window.crypto.subtle.deriveBits(
                {
                    name: 'PBKDF2',
                    salt: salt,
                    iterations: 100000,
                    hash: 'SHA-256'
                },
                key,
                256
            );
            
            // Combine salt and hash
            const hashArray = new Uint8Array(derivedBits);
            const combined = new Uint8Array(salt.length + hashArray.length);
            combined.set(salt);
            combined.set(hashArray, salt.length);
            
            // Convert to base64
            return btoa(String.fromCharCode.apply(null, combined));
        } catch (error) {
            console.error('Password hashing failed:', error);
            throw new Error('Failed to hash password');
        }
    }
    
    /**
     * Verify a password against a hash
     * @param {string} password - Plain text password
     * @param {string} hash - Hashed password (base64)
     * @returns {Promise<boolean>} True if password matches
     */
    static async verifyPassword(password, hash) {
        try {
            // Decode base64 hash
            const combined = Uint8Array.from(atob(hash), c => c.charCodeAt(0));
            
            // Extract salt (first 16 bytes)
            const salt = combined.slice(0, 16);
            const storedHash = combined.slice(16);
            
            // Convert password to ArrayBuffer
            const encoder = new TextEncoder();
            const data = encoder.encode(password);
            
            // Import password as key
            const key = await window.crypto.subtle.importKey(
                'raw',
                data,
                { name: 'PBKDF2' },
                false,
                ['deriveBits']
            );
            
            // Derive bits using same parameters
            const derivedBits = await window.crypto.subtle.deriveBits(
                {
                    name: 'PBKDF2',
                    salt: salt,
                    iterations: 100000,
                    hash: 'SHA-256'
                },
                key,
                256
            );
            
            const newHash = new Uint8Array(derivedBits);
            
            // Compare hashes
            if (newHash.length !== storedHash.length) {
                return false;
            }
            
            for (let i = 0; i < newHash.length; i++) {
                if (newHash[i] !== storedHash[i]) {
                    return false;
                }
            }
            
            return true;
        } catch (error) {
            console.error('Password verification failed:', error);
            return false;
        }
    }
    
    /**
     * Check if Web Crypto API is supported
     * @returns {boolean}
     */
    static isSupported() {
        return typeof window.crypto !== 'undefined' && 
               typeof window.crypto.subtle !== 'undefined';
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CryptoUtils };
}

console.log('🔐 Crypto Utils loaded');
