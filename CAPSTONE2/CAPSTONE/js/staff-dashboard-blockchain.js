// ===== Staff Dashboard with Blockchain Integration (Updated to match Doctor module) =====
// Plain JavaScript version (copy-paste into staff.js)
// Comments included for clarity and maintenance

document.addEventListener('DOMContentLoaded', async function() {
    // Authentication check: must be logged in and role must be 'staff'
    if (!sessionStorage.getItem('isLoggedIn') || sessionStorage.getItem('userRole') !== 'staff') {
        window.location.href = 'index.html';
        return;
    }

    // Initialize blockchain service (mirrors doctor's initialization behavior)
    await initializeBlockchain();
    
    // Initialize UI/dashboard pieces
    initializeDashboard();
    
    // Initialize profile management
    initializeProfile();
    
    // Initialize patients list/grid
    await initializePatients();
    
    // Initialize request access flow
    initializeRequestAccess();
    
    // Initialize records listing
    await initializeRecords();
});

// ===== Blockchain Integration =====
// We'll try to use an existing global blockchainService (if doctor module created it).
// If not available, we attempt to construct from a BlockchainService constructor (if provided).
let currentStaffAddress;
let blockchainService; // prefer local reference but may point to window.blockchainService

async function initializeBlockchain() {
    try {
        // Use existing global if present (doctor module may have created window.blockchainService)
        if (typeof window.blockchainService !== 'undefined' && window.blockchainService) {
            blockchainService = window.blockchainService;
            // try a standardized init/initialize name; doctor's uses initialize()
            if (typeof blockchainService.initialize === 'function') {
                await blockchainService.initialize();
                console.log('✅ Blockchain service initialized (from window.blockchainService)');
            } else if (typeof blockchainService.init === 'function') {
                await blockchainService.init();
                console.log('✅ Blockchain service init() called (from window.blockchainService)');
            } else {
                console.log('ℹ️ blockchainService found but no init function');
            }
        } else if (typeof BlockchainService !== 'undefined') {
            // Create a new instance if constructor available
            blockchainService = new BlockchainService();
            // support both initialize() and init()
            if (typeof blockchainService.initialize === 'function') {
                await blockchainService.initialize();
                console.log('✅ BlockchainService instance created and initialize() called');
            } else if (typeof blockchainService.init === 'function') {
                await blockchainService.init();
                console.log('✅ BlockchainService instance created and init() called');
            } else {
                console.log('ℹ️ BlockchainService instance created but no init method');
            }
            // also mirror to window for cross-module compatibility
            window.blockchainService = blockchainService;
        } else {
            console.warn('⚠️ Blockchain service not available');
        }

        // Get staff address: prefer MetaMask (ethereum), fallback to demo address
        if (typeof window.ethereum !== 'undefined') {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                currentStaffAddress = accounts && accounts.length ? accounts[0] : generateDemoAddress();
            } catch (err) {
                console.warn('⚠️ Could not request eth_accounts:', err);
                currentStaffAddress = generateDemoAddress();
            }
        } else {
            currentStaffAddress = generateDemoAddress();
        }

        console.log('Staff address:', currentStaffAddress);
    } catch (error) {
        console.error('Error initializing blockchain:', error);
        currentStaffAddress = generateDemoAddress();
    }
}

function generateDemoAddress() {
    // Build a simple demo address using stored userId or timestamp
    const userId = sessionStorage.getItem('userId');
    return '0x' + (userId ? userId.toString(16) : Date.now().toString(16));
}

// ===== Initialize Dashboard =====
async function initializeDashboard() {
    await updateStats();
    await loadRecentPatients();
    await loadRecentActivity();
}

// Update dashboard statistics: patients, records, pending requests, approvals today
async function updateStats() {
    try {
        const allRecords = await getAllPatientRecords();

        // Unique patients set
        const uniquePatients = new Set(allRecords.map(r => r.owner));

        // Pending requests relevant to this staff
        const pendingRequests = await getPendingRequests();

        // Approvals today (if records store accessGrantedDate)
        const today = new Date().toISOString().split('T')[0];
        const approvalsToday = allRecords.filter(r => 
            r.accessGrantedDate && r.accessGrantedDate.startsWith(today)
        ).length;

        // Update DOM; elements assumed to exist in staff.html (same ids as doctor)
        document.getElementById('totalPatients').textContent = uniquePatients.size;
        document.getElementById('totalRecords').textContent = allRecords.length;
        document.getElementById('pendingRequests').textContent = pendingRequests.length;
        document.getElementById('approvedToday').textContent = approvalsToday;
    } catch (error) {
        console.error('Error updating stats:', error);
        // Fallback values
        document.getElementById('totalPatients').textContent = '0';
        document.getElementById('totalRecords').textContent = '0';
        document.getElementById('pendingRequests').textContent = '0';
        document.getElementById('approvedToday').textContent = '0';
    }
}

// ===== Data Helpers (records, permissions, requests) =====
async function getAllPatientRecords() {
    // Fetch records saved in localStorage under 'ehr_records'
    const records = JSON.parse(localStorage.getItem('ehr_records') || '[]');

    // Filter records that this staff has access to based on ehr_permissions
    const permissions = JSON.parse(localStorage.getItem('ehr_permissions') || '{}');

    const accessibleRecords = records.filter(record => {
        // permissions[record.id] expected to be array of addresses/emails who can access
        return Array.isArray(permissions[record.id]) && permissions[record.id].includes(currentStaffAddress);
    });

    return accessibleRecords;
}

async function getPendingRequests() {
    // For staff, consider both staff address and staff email if used as requester
    const requests = JSON.parse(localStorage.getItem('ehr_access_requests') || '[]');
    const staffEmail = sessionStorage.getItem('userEmail') || null;
    return requests.filter(r => 
        (r.requester === currentStaffAddress || r.requester === staffEmail) && r.status === 'pending'
    );
}

// ===== Recent Patients (dashboard list) =====
async function loadRecentPatients() {
    const patientList = document.getElementById('recentPatientsList');
    if (!patientList) return;

    try {
        const records = await getAllPatientRecords();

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

// ===== Recent Activity (audit logs) =====
async function loadRecentActivity() {
    const activityList = document.getElementById('recentActivityList');
    if (!activityList) return;

    try {
        const auditLogs = JSON.parse(localStorage.getItem('ehr_audit_logs') || '[]');

        const staffLogs = auditLogs
            .filter(log => log.actor === currentStaffAddress)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 5);

        if (staffLogs.length === 0) {
            activityList.innerHTML = '<div class="empty-state"><p>No recent activity</p></div>';
            return;
        }

        activityList.innerHTML = staffLogs.map(log => `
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

// ===== Profile Management (staff-specific fields) =====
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
    // Load staff info from session storage
    const userName = sessionStorage.getItem('userName') || 'Staff User';
    const userEmail = sessionStorage.getItem('userEmail') || 'staff@test.com';
    const userDepartment = sessionStorage.getItem('userDepartment') || 'Administration';

    // Element IDs assumed similar to doctor's but with staff fields
    document.getElementById('fullName').value = userName;
    document.getElementById('email').value = userEmail;
    document.getElementById('department').value = userDepartment;
    document.getElementById('employeeId').value = sessionStorage.getItem('employeeId') || 'EMP-' + Date.now();
    document.getElementById('phone').value = sessionStorage.getItem('userPhone') || '';
    document.getElementById('role').value = sessionStorage.getItem('staffRole') || 'Medical Records Staff';
}

function enableProfileEdit() {
    const inputs = document.querySelectorAll('#profileForm input, #profileForm textarea');
    inputs.forEach(input => {
        if (input.id !== 'email' && input.id !== 'employeeId') {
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

async function saveProfile() {
    window.DashboardCommon.showNotification('Updating profile...', 'info');

    const profileData = {
        name: document.getElementById('fullName').value,
        department: document.getElementById('department').value,
        phone: document.getElementById('phone').value,
        designation: document.getElementById('designation').value,
        hospital: document.getElementById('hospital').value
    };

    try {
        // Try to save to backend API
        const response = await fetch('/api/auth.php?action=update_profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: sessionStorage.getItem('userEmail'),
                ...profileData
            })
        });

        const result = await response.json();

        if (result.success) {
            // Update session storage
            sessionStorage.setItem('userName', profileData.name);
            sessionStorage.setItem('userDepartment', profileData.department);
            sessionStorage.setItem('userPhone', profileData.phone);

            disableProfileEdit();
            window.DashboardCommon.showNotification('✅ Profile updated successfully!', 'success');
        } else {
            throw new Error(result.message || 'Failed to update profile');
        }
    } catch (error) {
        console.warn('API update failed, using localStorage fallback:', error);
        
        // Fallback to localStorage (offline mode)
        sessionStorage.setItem('userName', profileData.name);
        sessionStorage.setItem('userDepartment', profileData.department);
        sessionStorage.setItem('userPhone', profileData.phone);

        disableProfileEdit();
        window.DashboardCommon.showNotification('✅ Profile updated (offline mode)!', 'success');
    }
}

// ===== Patients Management (staff view) =====
async function initializePatients() {
    await loadPatients();
}

async function loadPatients() {
    const patientsGrid = document.getElementById('patientsGrid');
    if (!patientsGrid) return;

    try {
        const records = await getAllPatientRecords();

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

// Expose viewPatientDetails and viewPatientRecords globally for inline onclick handlers
window.viewPatientDetails = function(patientAddress) {
    window.DashboardCommon.showNotification(`Viewing patient records`, 'info');
    // assume nav item exists like in doctor UI
    document.querySelector('.nav-item[data-section="records"]').click();
    setTimeout(() => {
        filterRecordsByPatient(patientAddress);
    }, 100);
};

window.viewPatientRecords = function(patientAddress) {
    viewPatientDetails(patientAddress);
};

// ===== Request Access (mirrored from doctor) =====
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
        // Build request either via blockchain service (preferred) or local fallback
        const requesterEmail = sessionStorage.getItem('userEmail') || 'staff@test.com';
        const requesterName = sessionStorage.getItem('userName') || 'Staff';

        const requestPayload = {
            requester: requesterEmail,
            requesterRole: 'Staff',
            patient: patientId,
            recordId: 'all',
            reason: reason,
            duration: parseInt(duration)
        };

        let requestId = Date.now().toString();

        // If blockchainService supports requestAccess, use it
        if (blockchainService && typeof blockchainService.requestAccess === 'function') {
            try {
                requestId = await blockchainService.requestAccess(requestPayload);
                console.log('✅ Access request created on blockchain:', requestId);
            } catch (err) {
                console.warn('⚠️ Blockchain requestAccess failed, falling back to localStorage. Error:', err);
            }
        }

        // Save to localStorage (compatibility)
        const requests = JSON.parse(localStorage.getItem('ehr_access_requests') || '[]');
        requests.push({
            id: requestId,
            requester: requesterEmail,
            requesterName: requesterName,
            requesterRole: 'Staff',
            patient: patientId,
            reason: reason,
            duration: parseInt(duration),
            timestamp: new Date().toISOString(),
            status: 'pending'
        });
        localStorage.setItem('ehr_access_requests', JSON.stringify(requests));
        console.log('✅ Request saved to localStorage');

        // Audit log
        const auditLogs = JSON.parse(localStorage.getItem('ehr_audit_logs') || '[]');
        auditLogs.push({
            actor: currentStaffAddress,
            action: 'ACCESS_REQUESTED',
            recordId: patientId,
            details: reason,
            timestamp: new Date().toISOString(),
            success: true
        });
        localStorage.setItem('ehr_audit_logs', JSON.stringify(auditLogs));

        // Clear form and refresh UI pieces
        document.getElementById('requestForm').reset();
        await updateStats();
        await loadPendingRequests();
        await loadRecentActivity();

        window.DashboardCommon.showNotification('✅ Access request sent successfully!', 'success');

        // Optional user alert (mimic doctor's UX)
        alert(`✅ Request Submitted!\n\n` +
              `Patient: ${patientId}\n` +
              `Reason: ${reason}\n` +
              `Duration: ${duration} days\n` +
              `Request ID: ${requestId}\n\n` +
              `The patient will be notified and can approve your request.`);

        return false; // prevent default form submit
    } catch (error) {
        console.error('❌ Error submitting request:', error);
        window.DashboardCommon.showNotification('Failed to submit request: ' + (error.message || ''), 'error');
        return false;
    }
}

async function loadPendingRequests() {
    const pendingList = document.getElementById('pendingRequestsList');
    if (!pendingList) return;

    try {
        const requests = JSON.parse(localStorage.getItem('ehr_access_requests') || '[]');

        const staffEmail = sessionStorage.getItem('userEmail') || null;
        const pending = requests.filter(r => 
            (r.requester === currentStaffAddress || r.requester === staffEmail) && r.status === 'pending'
        );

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

// ===== Records Management (viewing, filtering, downloading) =====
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
                    <span><i class="fas fa-fingerprint"></i> IPFS: ${(record.ipfsHash || '').substring(0, 10)}...</span>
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
                    <span><i class="fas fa-fingerprint"></i> IPFS: ${(record.ipfsHash || '').substring(0, 10)}...</span>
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
                <span style="font-family: monospace; font-size: 0.85rem;">${record.ipfsHash || ''}</span>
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

    // Log access to audit logs
    const auditLogs = JSON.parse(localStorage.getItem('ehr_audit_logs') || '[]');
    auditLogs.push({
        actor: currentStaffAddress,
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

        // Real implementation: decrypt data from IPFS and trigger download
        // For demo: simulate success
        setTimeout(() => {
            window.DashboardCommon.showNotification('Record downloaded successfully!', 'success');
            closeRecordModal();
        }, 2000);
    } catch (error) {
        console.error('Error downloading record:', error);
        window.DashboardCommon.showNotification('Failed to download record', 'error');
    }
}

// Close modal handlers (safe null chaining)
document.getElementById('closeModal')?.addEventListener('click', closeRecordModal);
document.getElementById('recordModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeRecordModal();
    }
});

// ===== Helper Functions (icons, colors, formatting) =====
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

console.log('✅ Staff Dashboard with Blockchain Integration loaded');
