/**
 * API Client for Backend Communication
 * Handles all API requests to PHP backend
 */

class APIClient {
    constructor() {
        // ===== CONFIGURATION =====
        // Set to false when using Laragon/WAMP/XAMPP
        // Set to true for testing without PHP server
        this.useMockBackend = false;  // ✅ Now using real backend with Laragon!
        
        // For local development with Laragon/WAMP (nested folder structure)
        this.baseURL = 'http://localhost/CAPSTONapiE2/CAPSTONE/';
        
        // For Hostinger production, update to your domain:
        // this.baseURL = 'https://yourdomain.com/api';
        
        this.initialized = false;
    }

    async init() {
        // Check if mock backend is available
        if (typeof mockBackend !== 'undefined') {
            this.useMockBackend = true;
            this.initialized = true;
            console.log('✅ API Client initialized with Mock Backend (localStorage)');
            return;
        }

        // Try real API
        try {
            const response = await fetch(this.baseURL + '/test.php');
            this.initialized = response.ok;
            this.useMockBackend = false;
            console.log('✅ API Client initialized with Real Backend:', this.baseURL);
        } catch (error) {
            console.warn('⚠️ Real API not available, using Mock Backend');
            this.useMockBackend = true;
            this.initialized = true;
        }
    }

    /**
     * Check if API is available
     */
    isAvailable() {
        return this.initialized;
    }

    /**
     * Check if using mock backend
     */
    isMockBackend() {
        return this.useMockBackend;
    }

    /**
     * Generic API request - routes to mock or real backend
     */
    async request(endpoint, method = 'GET', data = null) {
        if (this.useMockBackend && typeof mockBackend !== 'undefined') {
            return await this.mockRequest(endpoint, method, data);
        }

        try {
            const options = {
                method: method,
                headers: {
                    'Content-Type': 'application/json'
                }
            };

            if (data && (method === 'POST' || method === 'PUT')) {
                options.body = JSON.stringify(data);
            }

            const response = await fetch(this.baseURL + endpoint, options);
            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error || 'API request failed');
            }

            return result.data;

        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    /**
     * Mock API request handler
     */
    async mockRequest(endpoint, method, data) {
        console.log(`🔧 Mock API: ${method} ${endpoint}`, data);

        try {
            let result;

            // Route to appropriate mock backend method
            if (endpoint.includes('/auth.php')) {
                const action = endpoint.includes('register') ? 'register' : 'login';
                if (action === 'register') {
                    result = await mockBackend.register(data);
                } else {
                    result = await mockBackend.login(data.email, data.password);
                }
            } else if (endpoint.includes('/records.php')) {
                if (method === 'GET') {
                    const params = new URLSearchParams(endpoint.split('?')[1] || '');
                    result = await mockBackend.getRecords(params.get('owner_email'));
                } else if (method === 'POST') {
                    result = await mockBackend.createRecord(data);
                } else if (method === 'PUT') {
                    result = await mockBackend.updateRecord(data.recordId, data);
                } else if (method === 'DELETE') {
                    result = await mockBackend.deleteRecord(data.recordId);
                }
            } else if (endpoint.includes('/requests.php')) {
                if (method === 'GET') {
                    const params = new URLSearchParams(endpoint.split('?')[1] || '');
                    result = await mockBackend.getAccessRequests({
                        patient_email: params.get('patient_email'),
                        requester_email: params.get('requester_email'),
                        status: params.get('status')
                    });
                } else if (method === 'POST') {
                    result = await mockBackend.createAccessRequest(data);
                } else if (method === 'PUT') {
                    result = await mockBackend.updateAccessRequest(data.requestId, data.status);
                } else if (method === 'DELETE') {
                    result = await mockBackend.deleteAccessRequest(data.requestId);
                }
            } else if (endpoint.includes('/permissions.php')) {
                if (method === 'GET') {
                    const params = new URLSearchParams(endpoint.split('?')[1] || '');
                    result = await mockBackend.getPermissions(params.get('patient_email'));
                } else if (method === 'PUT') {
                    result = await mockBackend.revokePermission(data.patientEmail, data.userEmail);
                }
            } else if (endpoint.includes('/audit.php')) {
                const params = new URLSearchParams(endpoint.split('?')[1] || '');
                result = await mockBackend.getAuditLogs(
                    params.get('actor_email'),
                    parseInt(params.get('limit')) || 50
                );
            } else if (endpoint.includes('/test.php')) {
                result = await mockBackend.test();
            }

            if (!result || !result.success) {
                throw new Error(result?.error || 'Mock API request failed');
            }

            return result.data;

        } catch (error) {
            console.error('Mock API request failed:', error);
            throw error;
        }
    }

    // ===== Records API =====

    async getRecords(ownerEmail = null) {
        const params = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : '';
        return await this.request('/records.php' + params, 'GET');
    }

    async createRecord(record) {
        return await this.request('/records.php', 'POST', record);
    }

    async updateRecord(recordId, updates) {
        return await this.request('/records.php', 'PUT', { recordId, ...updates });
    }

    async deleteRecord(recordId) {
        return await this.request('/records.php', 'DELETE', { recordId });
    }

    // ===== Access Requests API =====

    async getAccessRequests(filters = {}) {
        const params = new URLSearchParams();
        if (filters.patient_email) params.append('patient_email', filters.patient_email);
        if (filters.requester_email) params.append('requester_email', filters.requester_email);
        if (filters.status) params.append('status', filters.status);
        
        const queryString = params.toString();
        return await this.request('/requests.php' + (queryString ? '?' + queryString : ''), 'GET');
    }

    async createAccessRequest(request) {
        return await this.request('/requests.php', 'POST', request);
    }

    async updateAccessRequest(requestId, status) {
        return await this.request('/requests.php', 'PUT', { requestId, status });
    }

    async deleteAccessRequest(requestId) {
        return await this.request('/requests.php', 'DELETE', { requestId });
    }

    // ===== Permissions API =====

    async getPermissions(patientEmail = null) {
        const params = patientEmail ? `?patient_email=${encodeURIComponent(patientEmail)}` : '';
        return await this.request('/permissions.php' + params, 'GET');
    }

    async revokePermission(patientEmail, userEmail) {
        return await this.request('/permissions.php', 'PUT', { 
            patientEmail, 
            userEmail, 
            status: 'revoked' 
        });
    }

    // ===== Audit Logs API =====

    async getAuditLogs(actorEmail = null, limit = 50) {
        const params = new URLSearchParams();
        if (actorEmail) params.append('actor_email', actorEmail);
        params.append('limit', limit);
        
        return await this.request('/audit.php?' + params.toString(), 'GET');
    }

    // ===== Authentication API =====

    async login(email, password) {
        return await this.request('/auth.php?action=login', 'POST', { email, password });
    }

    async register(userData) {
        return await this.request('/auth.php?action=register', 'POST', userData);
    }
}

// Create global instance
const apiClient = new APIClient();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { APIClient, apiClient };
}

console.log('🌐 API Client loaded');
