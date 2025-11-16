/**
 * Mock Backend API
 * Simulates PHP backend using localStorage
 * Works with existing Python server - no XAMPP needed!
 */

class MockBackend {
    constructor() {
        this.initialized = false;
        this.init();
    }

    init() {
        // Initialize mock database in localStorage
        if (!localStorage.getItem('mock_users')) {
            localStorage.setItem('mock_users', JSON.stringify([
                {
                    id: 1,
                    email: 'patient@test.com',
                    password: 'patient123', // In real backend, this would be hashed
                    name: 'Patient User',
                    role: 'patient',
                    created_at: new Date().toISOString()
                },
                {
                    id: 2,
                    email: 'doctor@test.com',
                    password: 'doctor123',
                    name: 'Doctor User',
                    role: 'doctor',
                    created_at: new Date().toISOString()
                },
                {
                    id: 3,
                    email: 'staff@test.com',
                    password: 'staff123',
                    name: 'Staff User',
                    role: 'staff',
                    created_at: new Date().toISOString()
                }
            ]));
        }

        if (!localStorage.getItem('mock_records')) {
            localStorage.setItem('mock_records', JSON.stringify([]));
        }

        if (!localStorage.getItem('mock_requests')) {
            localStorage.setItem('mock_requests', JSON.stringify([]));
        }

        if (!localStorage.getItem('mock_permissions')) {
            localStorage.setItem('mock_permissions', JSON.stringify([]));
        }

        if (!localStorage.getItem('mock_audit_logs')) {
            localStorage.setItem('mock_audit_logs', JSON.stringify([]));
        }

        this.initialized = true;
        console.log('✅ Mock Backend initialized');
    }

    // Helper to get data
    getData(key) {
        return JSON.parse(localStorage.getItem(key) || '[]');
    }

    // Helper to save data
    saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
        // Trigger storage event for real-time sync
        window.dispatchEvent(new StorageEvent('storage', {
            key: key,
            newValue: JSON.stringify(data),
            url: window.location.href
        }));
    }

    // Helper to log audit
    logAudit(actor, action, recordId, details) {
        const logs = this.getData('mock_audit_logs');
        logs.push({
            id: logs.length + 1,
            actor: actor,
            action: action,
            recordId: recordId,
            details: details,
            ipAddress: '127.0.0.1',
            userAgent: navigator.userAgent,
            success: true,
            timestamp: new Date().toISOString()
        });
        this.saveData('mock_audit_logs', logs);
    }

    // ===== Authentication API =====

    async register(userData) {
        try {
            const users = this.getData('mock_users');
            
            // Check if email exists
            if (users.find(u => u.email === userData.email)) {
                return {
                    success: false,
                    error: 'Email already exists'
                };
            }

            // Create new user
            const newUser = {
                id: users.length + 1,
                email: userData.email,
                password: userData.password, // In real backend, would be hashed
                name: userData.name,
                role: userData.role,
                created_at: new Date().toISOString()
            };

            users.push(newUser);
            this.saveData('mock_users', users);

            this.logAudit(userData.email, 'USER_REGISTERED', null, `Role: ${userData.role}`);

            return {
                success: true,
                data: {
                    user: {
                        id: newUser.id,
                        email: newUser.email,
                        name: newUser.name,
                        role: newUser.role
                    },
                    message: 'Registration successful'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async login(email, password) {
        try {
            const users = this.getData('mock_users');
            const user = users.find(u => u.email === email && u.password === password);

            if (!user) {
                return {
                    success: false,
                    error: 'Invalid credentials'
                };
            }

            this.logAudit(email, 'USER_LOGIN', null, 'User logged in');

            return {
                success: true,
                data: {
                    user: {
                        email: user.email,
                        name: user.name,
                        role: user.role
                    },
                    message: 'Login successful'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // ===== Records API =====

    async getRecords(ownerEmail = null) {
        try {
            let records = this.getData('mock_records');
            
            if (ownerEmail) {
                records = records.filter(r => r.owner === ownerEmail);
            }

            return {
                success: true,
                data: records
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async createRecord(record) {
        try {
            const records = this.getData('mock_records');
            
            // Check if record exists
            if (records.find(r => r.recordId === record.recordId)) {
                return {
                    success: false,
                    error: 'Record already exists'
                };
            }

            const newRecord = {
                id: records.length + 1,
                recordId: record.recordId,
                owner: record.owner,
                ownerName: record.ownerName,
                title: record.title,
                fileName: record.title,
                type: record.type,
                description: record.description || '',
                ipfsHash: record.ipfsHash,
                metadataHash: record.metadataHash || null,
                size: record.size || null,
                encrypted: true,
                encryptionAlgorithm: record.encryptionAlgorithm || 'AES-128-GCM',
                txHash: record.txHash || null,
                timestamp: new Date().toISOString(),
                date: new Date().toISOString()
            };

            records.push(newRecord);
            this.saveData('mock_records', records);

            this.logAudit(record.owner, 'RECORD_CREATED', record.recordId, `IPFS: ${record.ipfsHash}`);

            return {
                success: true,
                data: {
                    id: newRecord.id,
                    recordId: newRecord.recordId,
                    message: 'Record created successfully'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async updateRecord(recordId, updates) {
        try {
            const records = this.getData('mock_records');
            const index = records.findIndex(r => r.recordId === recordId);

            if (index === -1) {
                return {
                    success: false,
                    error: 'Record not found'
                };
            }

            records[index] = { ...records[index], ...updates };
            this.saveData('mock_records', records);

            return {
                success: true,
                data: {
                    message: 'Record updated successfully'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async deleteRecord(recordId) {
        try {
            let records = this.getData('mock_records');
            const initialLength = records.length;
            
            records = records.filter(r => r.recordId !== recordId);
            
            if (records.length === initialLength) {
                return {
                    success: false,
                    error: 'Record not found'
                };
            }

            this.saveData('mock_records', records);

            return {
                success: true,
                data: {
                    message: 'Record deleted successfully'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // ===== Access Requests API =====

    async getAccessRequests(filters = {}) {
        try {
            let requests = this.getData('mock_requests');

            if (filters.patient_email) {
                requests = requests.filter(r => r.patient === filters.patient_email);
            }

            if (filters.requester_email) {
                requests = requests.filter(r => r.requester === filters.requester_email);
            }

            if (filters.status) {
                requests = requests.filter(r => r.status === filters.status);
            }

            return {
                success: true,
                data: requests
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async createAccessRequest(request) {
        try {
            const requests = this.getData('mock_requests');
            
            const requestId = 'REQ_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);

            const newRequest = {
                id: requestId,
                requester: request.requester,
                requesterName: request.requesterName || request.requester,
                requesterRole: request.requesterRole,
                patient: request.patient,
                reason: request.reason,
                duration: request.duration || 30,
                status: 'pending',
                timestamp: new Date().toISOString(),
                requestDate: new Date().toISOString()
            };

            requests.push(newRequest);
            this.saveData('mock_requests', requests);

            this.logAudit(request.requester, 'ACCESS_REQUESTED', requestId, `Requested access to ${request.patient}`);

            return {
                success: true,
                data: {
                    requestId: requestId,
                    message: 'Access request created successfully'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async updateAccessRequest(requestId, status) {
        try {
            const requests = this.getData('mock_requests');
            const index = requests.findIndex(r => r.id === requestId);

            if (index === -1) {
                return {
                    success: false,
                    error: 'Request not found'
                };
            }

            requests[index].status = status;
            this.saveData('mock_requests', requests);

            // If approved, create permission
            if (status === 'approved') {
                const request = requests[index];
                const permissions = this.getData('mock_permissions');
                
                permissions.push({
                    id: permissions.length + 1,
                    patient: request.patient,
                    user: request.requester,
                    role: request.requesterRole,
                    grantedDate: new Date().toISOString(),
                    expiryDate: new Date(Date.now() + request.duration * 24 * 60 * 60 * 1000).toISOString(),
                    status: 'active',
                    accessCount: 0
                });

                this.saveData('mock_permissions', permissions);
                this.logAudit(request.patient, 'ACCESS_GRANTED', requestId, `Granted access to ${request.requester}`);
            }

            return {
                success: true,
                data: {
                    requestId: requestId,
                    status: status,
                    message: 'Request updated successfully'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async deleteAccessRequest(requestId) {
        try {
            let requests = this.getData('mock_requests');
            const initialLength = requests.length;
            
            requests = requests.filter(r => r.id !== requestId);
            
            if (requests.length === initialLength) {
                return {
                    success: false,
                    error: 'Request not found'
                };
            }

            this.saveData('mock_requests', requests);

            return {
                success: true,
                data: {
                    message: 'Request deleted successfully'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // ===== Permissions API =====

    async getPermissions(patientEmail = null) {
        try {
            let permissions = this.getData('mock_permissions');

            if (patientEmail) {
                permissions = permissions.filter(p => p.patient === patientEmail);
            }

            return {
                success: true,
                data: permissions
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async revokePermission(patientEmail, userEmail) {
        try {
            const permissions = this.getData('mock_permissions');
            const index = permissions.findIndex(p => p.patient === patientEmail && p.user === userEmail);

            if (index === -1) {
                return {
                    success: false,
                    error: 'Permission not found'
                };
            }

            permissions[index].status = 'revoked';
            this.saveData('mock_permissions', permissions);

            this.logAudit(patientEmail, 'PERMISSION_REVOKED', null, `Revoked access from ${userEmail}`);

            return {
                success: true,
                data: {
                    message: 'Permission revoked successfully'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // ===== Audit Logs API =====

    async getAuditLogs(actorEmail = null, limit = 50) {
        try {
            let logs = this.getData('mock_audit_logs');

            if (actorEmail) {
                logs = logs.filter(l => l.actor === actorEmail);
            }

            // Sort by timestamp descending
            logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            // Limit results
            logs = logs.slice(0, limit);

            return {
                success: true,
                data: {
                    logs: logs,
                    total: logs.length,
                    limit: limit,
                    offset: 0
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // ===== Health Check =====

    async test() {
        return {
            success: true,
            data: {
                message: 'Mock Backend API is working',
                database: 'localStorage',
                timestamp: new Date().toISOString()
            }
        };
    }
}

// Create global instance
const mockBackend = new MockBackend();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MockBackend, mockBackend };
}

console.log('🔧 Mock Backend loaded - No XAMPP needed!');
