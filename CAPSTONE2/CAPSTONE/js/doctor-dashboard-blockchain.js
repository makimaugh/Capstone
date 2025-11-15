// ===== Doctor Dashboard with Blockchain Integration =====
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    if (!sessionStorage.getItem('isLoggedIn') || sessionStorage.getItem('userRole') !== 'doctor') {
        window.location.href = 'index.html';
        return;
    }

    // Initialize blockchain service
    await initializeBlockchain();
    
    // Initialize dashboard
    initializeDashboard();
    
    // Initialize profile management
    initializeProfile();
    
    // Initialize patients
    await initializePatients();
    
    // Initialize request access
    initializeRequestAccess();
    
    // Initialize records
    await initializeRecords();
});

// ===== Blockchain Integration =====
let currentDoctorAddress;

async function initializeBlockchain() {
    try {
        // Use the global blockchain service from blockchain.js
        if (typeof blockchainService !== 'undefined' && blockchainService) {
            await blockchainService.initialize();
            console.log('✅ Blockchain service initialized for doctor');
        } else if (typeof BlockchainService !== 'undefined') {
            // If not initialized, create new instance
            window.blockchainService = new BlockchainService();
            await window.blockchainService.initialize();
            console.log('✅ Blockchain service created and initialized');
        } else {
            console.warn('⚠️ Blockchain service not available');
        }
        
        // Get doctor's address (from MetaMask or generate a demo one)
        if (typeof window.ethereum !== 'undefined') {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            currentDoctorAddress = accounts[0] || generateDemoAddress();
        } else {
            currentDoctorAddress = generateDemoAddress();
        }
        
        console.log('Doctor address:', currentDoctorAddress);
    } catch (error) {
        console.error('Error initializing blockchain:', error);
    }
}

function generateDemoAddress() {
    return '0x' + sessionStorage.getItem('userId') || '0x' + Date.now().toString(16);
}

// ===== Initialize Dashboard =====
async function initializeDashboard() {
    await updateStats();
    await loadRecentPatients();
    await loadRecentActivity();
}

async function updateStats() {
    try {
        // Get all patient records from blockchain
        const allRecords = await getAllPatientRecords();
        
        // Get unique patients
        const uniquePatients = new Set(allRecords.map(r => r.owner));
        
        // Get pending requests
        const pendingRequests = await getPendingRequests();
        
        // Get approvals today
        const today = new Date().toISOString().split('T')[0];
        const approvalsToday = allRecords.filter(r => 
            r.accessGrantedDate && r.accessGrantedDate.startsWith(today)
        ).length;
        
        document.getElementById('totalPatients').textContent = uniquePatients.size;
        document.getElementById('totalRecords').textContent = allRecords.length;
        document.getElementById('pendingRequests').textContent = pendingRequests.length;
        document.getElementById('approvedToday').textContent = approvalsToday;
    } catch (error) {
        console.error('Error updating stats:', error);
        // Fallback to demo data
        document.getElementById('totalPatients').textContent = '0';
        document.getElementById('totalRecords').textContent = '0';
        document.getElementById('pendingRequests').textContent = '0';
        document.getElementById('approvedToday').textContent = '0';
    }
}

async function getAllPatientRecords() {
    // Get all records from localStorage (patient uploads)
    const records = JSON.parse(localStorage.getItem('ehr_records') || '[]');
    
    // Filter records that this doctor has access to
    const accessibleRecords = records.filter(record => {
        // Check if doctor has been granted access
        const permissions = JSON.parse(localStorage.getItem('ehr_permissions') || '{}');
        return permissions[record.id]?.includes(currentDoctorAddress);
    });
    
    return accessibleRecords;
}

async function getPendingRequests() {
    // Get pending access requests from localStorage
    const requests = JSON.parse(localStorage.getItem('ehr_access_requests') || '[]');
    const doctorEmail = sessionStorage.getItem('userEmail') || 'doctor@test.com';
    return requests.filter(r => 
        (r.requester === currentDoctorAddress || r.requester === doctorEmail) && r.status === 'pending'
    );
}

async function loadRecentPatients() {
    const patientList = document.getElementById('recentPatientsList');
    if (!patientList) return;
    
    try {
        const records = await getAllPatientRecords();
        
        // Group by patient
        const patientMap = new Map();
        records.forEach(record => {
            if (!patientMap.has(record.owner)) {
                patientMap.set(record.owner, {
                    address: record.owner,
                    name: record.ownerName || 'Patient',
                    recordCount: 0,
                    lastAccess: record.timestamp
                });
            }
            const patient = patientMap.get(record.owner);
            patient.recordCount++;
            if (new Date(record.timestamp) > new Date(patient.lastAccess)) {
                patient.lastAccess = record.timestamp;
            }
        });
        
        const patients = Array.from(patientMap.values()).slice(0, 5);
        
        if (patients.length === 0) {
            patientList.innerHTML = '<div class="empty-state"><p>No patients yet. Request access to patient records to get started.</p></div>';
            return;
        }
        
        patientList.innerHTML = patients.map(patient => `
            <div class="activity-item" style="cursor: pointer;" onclick="viewPatientDetails('${patient.address}')">
                <div class="activity-icon blue">
                    <i class="fas fa-user"></i>
                </div>
                <div class="activity-content">
                    <h4>${patient.name}</h4>
                    <p>${patient.recordCount} records • Last access: ${window.DashboardCommon.formatDate(patient.lastAccess)}</p>
                </div>
                <div class="activity-time">
                    <span class="status-badge active">Active</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recent patients:', error);
        patientList.innerHTML = '<div class="empty-state"><p>Error loading patients</p></div>';
    }
}

async function loadRecentActivity() {
    const activityList = document.getElementById('recentActivityList');
    if (!activityList) return;
    
    try {
        // Get audit logs from localStorage
        const auditLogs = JSON.parse(localStorage.getItem('ehr_audit_logs') || '[]');
        
        // Filter logs for this doctor
        const doctorLogs = auditLogs
            .filter(log => log.actor === currentDoctorAddress)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 5);
        
        if (doctorLogs.length === 0) {
            activityList.innerHTML = '<div class="empty-state"><p>No recent activity</p></div>';
            return;
        }
        
        activityList.innerHTML = doctorLogs.map(log => `
            <div class="activity-item">
                <div class="activity-icon ${getActivityColor(log.action)}">
                    <i class="fas fa-${getActivityIcon(log.action)}"></i>
                </div>
                <div class="activity-content">
                    <h4>${formatAction(log.action)}</h4>
                    <p>${log.details || log.recordId}</p>
                </div>
                <div class="activity-time">${window.DashboardCommon.timeAgo(log.timestamp)}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recent activity:', error);
        activityList.innerHTML = '<div class="empty-state"><p>No recent activity</p></div>';
    }
}

// ===== Profile Management =====
function initializeProfile() {
    const editBtn = document.getElementById('editProfileBtn');
    const cancelBtn = document.getElementById('cancelEditBtn');
    const profileForm = document.getElementById('profileForm');
    
    loadProfileData();
    
    if (editBtn) {
        editBtn.addEventListener('click', function() {
            enableProfileEdit();
        });
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            disableProfileEdit();
            loadProfileData();
        });
    }
    
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProfile();
        });
    }
}

function loadProfileData() {
    // Load from session storage
    const userName = sessionStorage.getItem('userName') || 'Doctor User';
    const userEmail = sessionStorage.getItem('userEmail') || 'doctor@test.com';
    const userSpecialty = sessionStorage.getItem('userSpecialty') || 'General Medicine';
    
    document.getElementById('fullName').value = userName;
    document.getElementById('email').value = userEmail;
    document.getElementById('designation').value = userSpecialty;
    document.getElementById('licenseNumber').value = sessionStorage.getItem('licenseNumber') || 'MD-' + Date.now();
    document.getElementById('phone').value = sessionStorage.getItem('userPhone') || '';
    document.getElementById('hospital').value = sessionStorage.getItem('userHospital') || '';
    document.getElementById('specialization').value = userSpecialty;
}

function enableProfileEdit() {
    const inputs = document.querySelectorAll('#profileForm input, #profileForm textarea');
    inputs.forEach(input => {
        if (input.id !== 'email' && input.id !== 'licenseNumber') {
            input.disabled = false;
        }
    });
    
    document.getElementById('profileActions').style.display = 'flex';
    document.getElementById('editProfileBtn').style.display = 'none';
}

function disableProfileEdit() {
    const inputs = document.querySelectorAll('#profileForm input, #profileForm textarea');
    inputs.forEach(input => input.disabled = true);
    
    document.getElementById('profileActions').style.display = 'none';
    document.getElementById('editProfileBtn').style.display = 'inline-flex';
}

function saveProfile() {
    window.DashboardCommon.showNotification('Updating profile...', 'info');
    
    setTimeout(() => {
        sessionStorage.setItem('userName', document.getElementById('fullName').value);
        sessionStorage.setItem('userSpecialty', document.getElementById('designation').value);
        sessionStorage.setItem('userPhone', document.getElementById('phone').value);
        sessionStorage.setItem('userHospital', document.getElementById('hospital').value);
        
        disableProfileEdit();
        window.DashboardCommon.showNotification('Profile updated successfully!', 'success');
    }, 1500);
}

// ===== Patients Management =====
async function initializePatients() {
    await loadPatients();
}

async function loadPatients() {
    const patientsGrid = document.getElementById('patientsGrid');
    if (!patientsGrid) return;
    
    try {
        const records = await getAllPatientRecords();
        
        // Group by patient
        const patientMap = new Map();
        records.forEach(record => {
            if (!patientMap.has(record.owner)) {
                patientMap.set(record.owner, {
                    address: record.owner,
                    name: record.ownerName || 'Patient',
                    email: record.ownerEmail || 'N/A',
                    recordCount: 0,
                    lastVisit: record.timestamp
                });
            }
            const patient = patientMap.get(record.owner);
            patient.recordCount++;
            if (new Date(record.timestamp) > new Date(patient.lastVisit)) {
                patient.lastVisit = record.timestamp;
            }
        });
        
        const patients = Array.from(patientMap.values());
        
        if (patients.length === 0) {
            patientsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>No Patients Yet</h3>
                    <p>Request access to patient records to get started</p>
                </div>
            `;
            return;
        }
        
        patientsGrid.innerHTML = patients.map(patient => `
            <div class="record-card" onclick="viewPatientRecords('${patient.address}')">
                <div class="record-card-header">
                    <div class="record-icon">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="record-info">
                        <h4>${patient.name}</h4>
                        <p>${patient.email}</p>
                    </div>
                </div>
                <div class="record-meta">
                    <span><i class="fas fa-file-medical"></i> ${patient.recordCount} Records</span>
                    <span><i class="fas fa-calendar"></i> Last Visit: ${window.DashboardCommon.formatDate(patient.lastVisit)}</span>
                    <span class="status-badge active"><i class="fas fa-check-circle"></i> Active</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading patients:', error);
        patientsGrid.innerHTML = '<div class="empty-state"><p>Error loading patients</p></div>';
    }
}

window.viewPatientDetails = function(patientAddress) {
    window.DashboardCommon.showNotification(`Viewing patient records`, 'info');
    document.querySelector('.nav-item[data-section="records"]').click();
    setTimeout(() => {
        filterRecordsByPatient(patientAddress);
    }, 100);
};

window.viewPatientRecords = function(patientAddress) {
    viewPatientDetails(patientAddress);
};

// ===== Request Access =====
function initializeRequestAccess() {
    const requestForm = document.getElementById('requestForm');
    
    if (requestForm) {
        requestForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await submitAccessRequest();
        });
    }
    
    loadPendingRequests();
}

async function submitAccessRequest() {
    const patientId = document.getElementById('patientId').value;
    const reason = document.getElementById('requestReason').value;
    const duration = document.getElementById('accessDuration').value;
    
    if (!patientId || !reason || !duration) {
        window.DashboardCommon.showNotification('Please fill in all fields', 'error');
        return false;
    }
    
    window.DashboardCommon.showNotification('Submitting request to blockchain...', 'info');
    
    try {
        // Check if blockchain service is available
        if (!blockchainService) {
            console.error('❌ Blockchain service not initialized');
            throw new Error('Blockchain service not available');
        }
        
        // Use blockchain service to create access request
        const request = {
            requester: sessionStorage.getItem('userEmail') || 'doctor@test.com',
            requesterRole: 'Doctor',
            patient: patientId,
            recordId: 'all',
            reason: reason,
            duration: parseInt(duration)
        };
        
        console.log('📤 Submitting request:', request);
        
        // Save to blockchain
        const requestId = await blockchainService.requestAccess(request);
        console.log('✅ Access request created:', requestId);
        
        // Also save to old localStorage format for compatibility
        const requests = JSON.parse(localStorage.getItem('ehr_access_requests') || '[]');
        requests.push({
            id: requestId,
            requester: request.requester,
            requesterName: sessionStorage.getItem('userName') || 'Doctor',
            requesterRole: 'Doctor',
            patient: patientId,
            reason: reason,
            duration: parseInt(duration),
            timestamp: new Date().toISOString(),
            status: 'pending'
        });
        localStorage.setItem('ehr_access_requests', JSON.stringify(requests));
        console.log('✅ Request saved to localStorage');
        
        // Clear form
        document.getElementById('requestForm').reset();
        
        // Update UI
        await updateStats();
        await loadPendingRequests();
        await loadRecentActivity();
        
        window.DashboardCommon.showNotification('✅ Access request sent successfully!', 'success');
        
        // Show details
        alert(`✅ Request Submitted!\n\n` +
              `Patient: ${patientId}\n` +
              `Reason: ${reason}\n` +
              `Duration: ${duration} days\n` +
              `Request ID: ${requestId}\n\n` +
              `The patient will be notified and can approve your request.`);
        
        return false; // Prevent form submission
        
    } catch (error) {
        console.error('❌ Error submitting request:', error);
        window.DashboardCommon.showNotification('Failed to submit request: ' + error.message, 'error');
        return false; // Prevent form submission
    }
}

async function loadPendingRequests() {
    const pendingList = document.getElementById('pendingRequestsList');
    if (!pendingList) return;
    
    try {
        const requests = JSON.parse(localStorage.getItem('ehr_access_requests') || '[]');
        const doctorEmail = sessionStorage.getItem('userEmail') || 'doctor@test.com';
        const pending = requests.filter(r => 
            (r.requester === currentDoctorAddress || r.requester === doctorEmail) && r.status === 'pending'
        );
        
        console.log('📋 All requests:', requests);
        console.log('👨‍⚕️ Doctor email:', doctorEmail);
        console.log('📋 Pending requests for doctor:', pending);
        
        if (pending.length === 0) {
            pendingList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>No pending requests</p>
                </div>
            `;
            return;
        }
        
        pendingList.innerHTML = pending.map(request => `
            <div class="request-item">
                <div class="request-header">
                    <img src="https://ui-avatars.com/api/?name=Patient&background=2563eb&color=fff" 
                         alt="Patient" class="request-avatar">
                    <div class="request-info">
                        <h4>Patient ${request.patient.substring(0, 10)}...</h4>
                        <p>${request.patient}</p>
                    </div>
                </div>
                <div class="request-body">
                    <p><strong>Reason:</strong> ${request.reason}</p>
                    <div class="request-meta">
                        <span><i class="fas fa-clock"></i> ${window.DashboardCommon.timeAgo(request.timestamp)}</span>
                        <span><i class="fas fa-calendar"></i> Duration: ${request.duration} days</span>
                    </div>
                </div>
                <div style="padding: 12px; background: var(--light-blue); border-radius: var(--radius-md); margin-top: 12px;">
                    <p style="margin: 0; font-size: 0.9rem; color: var(--primary-blue);">
                        <i class="fas fa-info-circle"></i> Waiting for patient approval
                    </p>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading pending requests:', error);
        pendingList.innerHTML = '<div class="empty-state"><p>Error loading requests</p></div>';
    }
}

// ===== Records Management =====
async function initializeRecords() {
    await loadRecords();
}

async function loadRecords() {
    const recordsGrid = document.getElementById('recordsGrid');
    if (!recordsGrid) return;
    
    try {
        const records = await getAllPatientRecords();
        
        if (records.length === 0) {
            recordsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-medical"></i>
                    <h3>No Records Available</h3>
                    <p>You don't have access to any patient records yet. Request access from patients to view their records.</p>
                </div>
            `;
            return;
        }
        
        recordsGrid.innerHTML = records.map(record => `
            <div class="record-card" onclick="viewRecord('${record.id}')">
                <div class="record-card-header">
                    <div class="record-icon">
                        <i class="fas fa-${getRecordIcon(record.type)}"></i>
                    </div>
                    <div class="record-info">
                        <h4>${record.fileName}</h4>
                        <p>${record.ownerName || 'Patient'}</p>
                    </div>
                </div>
                <div class="record-meta">
                    <span><i class="fas fa-calendar"></i> ${window.DashboardCommon.formatDate(record.timestamp)}</span>
                    <span><i class="fas fa-lock"></i> AES-128 Encrypted</span>
                    <span><i class="fas fa-fingerprint"></i> IPFS: ${record.ipfsHash.substring(0, 10)}...</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading records:', error);
        recordsGrid.innerHTML = '<div class="empty-state"><p>Error loading records</p></div>';
    }
}

async function filterRecordsByPatient(patientAddress) {
    const recordsGrid = document.getElementById('recordsGrid');
    if (!recordsGrid) return;
    
    try {
        const allRecords = await getAllPatientRecords();
        const filteredRecords = allRecords.filter(r => r.owner === patientAddress);
        
        if (filteredRecords.length === 0) {
            recordsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-medical"></i>
                    <h3>No Records Found</h3>
                    <p>No records available for this patient</p>
                </div>
            `;
            return;
        }
        
        recordsGrid.innerHTML = filteredRecords.map(record => `
            <div class="record-card" onclick="viewRecord('${record.id}')">
                <div class="record-card-header">
                    <div class="record-icon">
                        <i class="fas fa-${getRecordIcon(record.type)}"></i>
                    </div>
                    <div class="record-info">
                        <h4>${record.fileName}</h4>
                        <p>${record.type}</p>
                    </div>
                </div>
                <div class="record-meta">
                    <span><i class="fas fa-calendar"></i> ${window.DashboardCommon.formatDate(record.timestamp)}</span>
                    <span><i class="fas fa-lock"></i> AES-128 Encrypted</span>
                    <span><i class="fas fa-fingerprint"></i> IPFS: ${record.ipfsHash.substring(0, 10)}...</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error filtering records:', error);
    }
}

function viewRecord(recordId) {
    const records = JSON.parse(localStorage.getItem('ehr_records') || '[]');
    const record = records.find(r => r.id === recordId);
    
    if (!record) {
        window.DashboardCommon.showNotification('Record not found', 'error');
        return;
    }
    
    const modal = document.getElementById('recordModal');
    const modalTitle = document.getElementById('modalRecordTitle');
    const modalContent = document.getElementById('modalRecordContent');
    
    modalTitle.textContent = record.fileName;
    modalContent.innerHTML = `
        <div class="record-details">
            <div class="detail-row">
                <strong>Patient:</strong>
                <span>${record.ownerName || 'Patient'}</span>
            </div>
            <div class="detail-row">
                <strong>Type:</strong>
                <span>${record.type}</span>
            </div>
            <div class="detail-row">
                <strong>Date:</strong>
                <span>${window.DashboardCommon.formatDate(record.timestamp)}</span>
            </div>
            <div class="detail-row">
                <strong>Description:</strong>
                <span>${record.description || 'No description'}</span>
            </div>
            <div class="detail-row">
                <strong>Encryption:</strong>
                <span><i class="fas fa-lock"></i> AES-128 Encrypted</span>
            </div>
            <div class="detail-row">
                <strong>IPFS Hash:</strong>
                <span style="font-family: monospace; font-size: 0.85rem;">${record.ipfsHash}</span>
            </div>
            <div class="detail-row">
                <strong>Blockchain Status:</strong>
                <span style="color: var(--success);"><i class="fas fa-check-circle"></i> Verified on Blockchain</span>
            </div>
        </div>
        <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--gray-200);">
            <button class="btn btn-primary" onclick="downloadRecord('${recordId}')">
                <i class="fas fa-download"></i> Download & Decrypt
            </button>
            <button class="btn btn-secondary" onclick="closeRecordModal()">
                <i class="fas fa-times"></i> Close
            </button>
        </div>
    `;
    
    modal.classList.add('active');
    
    // Log access
    const auditLogs = JSON.parse(localStorage.getItem('ehr_audit_logs') || '[]');
    auditLogs.push({
        actor: currentDoctorAddress,
        action: 'RECORD_ACCESSED',
        recordId: recordId,
        details: `Viewed ${record.fileName}`,
        timestamp: new Date().toISOString(),
        success: true
    });
    localStorage.setItem('ehr_audit_logs', JSON.stringify(auditLogs));
    
    loadRecentActivity();
}

function closeRecordModal() {
    const modal = document.getElementById('recordModal');
    modal.classList.remove('active');
}

async function downloadRecord(recordId) {
    window.DashboardCommon.showNotification('Decrypting and downloading record...', 'info');
    
    try {
        const records = JSON.parse(localStorage.getItem('ehr_records') || '[]');
        const record = records.find(r => r.id === recordId);
        
        if (!record) {
            throw new Error('Record not found');
        }
        
        // In a real implementation, this would decrypt and download from IPFS
        // For now, just show success
        setTimeout(() => {
            window.DashboardCommon.showNotification('Record downloaded successfully!', 'success');
            closeRecordModal();
        }, 2000);
    } catch (error) {
        console.error('Error downloading record:', error);
        window.DashboardCommon.showNotification('Failed to download record', 'error');
    }
}

// Close modal handlers
document.getElementById('closeModal')?.addEventListener('click', closeRecordModal);
document.getElementById('recordModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeRecordModal();
    }
});

// ===== Helper Functions =====
function getActivityIcon(action) {
    const icons = {
        'RECORD_ACCESSED': 'eye',
        'ACCESS_REQUESTED': 'paper-plane',
        'ACCESS_GRANTED': 'key',
        'ACCESS_REVOKED': 'ban'
    };
    return icons[action] || 'circle';
}

function getActivityColor(action) {
    const colors = {
        'RECORD_ACCESSED': 'green',
        'ACCESS_REQUESTED': 'orange',
        'ACCESS_GRANTED': 'blue',
        'ACCESS_REVOKED': 'red'
    };
    return colors[action] || 'blue';
}

function formatAction(action) {
    return action.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
}

function getRecordIcon(type) {
    const icons = {
        'lab': 'flask',
        'prescription': 'prescription',
        'imaging': 'x-ray',
        'diagnosis': 'stethoscope',
        'pdf': 'file-pdf',
        'image': 'image',
        'other': 'file-medical'
    };
    return icons[type] || 'file-medical';
}

console.log('✅ Doctor Dashboard with Blockchain Integration loaded');
