// ===== Doctor Dashboard JavaScript =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize dashboard
    initializeDashboard();
    
    // Initialize profile management
    initializeProfile();
    
    // Initialize patients
    initializePatients();
    
    // Initialize request access
    initializeRequestAccess();
    
    // Initialize records
    initializeRecords();
    
    // Load mock data
    loadMockData();
});

// ===== Mock Data =====
const mockData = {
    profile: {
        fullName: 'Dr. John Smith',
        email: 'doctor@test.com',
        designation: 'Cardiologist',
        licenseNumber: 'MD-12345',
        phone: '+1234567890',
        hospital: 'City General Hospital',
        specialization: 'Cardiology, Heart Surgery, Interventional Cardiology'
    },
    patients: [
        {
            id: 1,
            name: 'John Doe',
            email: 'patient@test.com',
            age: 34,
            bloodGroup: 'O+',
            lastVisit: '2024-01-15',
            recordCount: 3,
            status: 'active'
        },
        {
            id: 2,
            name: 'Jane Smith',
            email: 'jane.smith@test.com',
            age: 28,
            bloodGroup: 'A+',
            lastVisit: '2024-01-12',
            recordCount: 5,
            status: 'active'
        },
        {
            id: 3,
            name: 'Robert Johnson',
            email: 'robert.j@test.com',
            age: 45,
            bloodGroup: 'B+',
            lastVisit: '2024-01-10',
            recordCount: 2,
            status: 'active'
        }
    ],
    pendingRequests: [
        {
            id: 1,
            patientName: 'Sarah Williams',
            patientEmail: 'sarah.w@test.com',
            reason: 'Follow-up consultation for cardiac evaluation',
            requestDate: '2024-01-18T10:00:00',
            duration: 180,
            status: 'pending'
        }
    ],
    records: [
        {
            id: 1,
            patientId: 1,
            patientName: 'John Doe',
            title: 'Blood Test Results',
            type: 'lab',
            date: '2024-01-15',
            description: 'Complete blood count and lipid profile',
            ipfsHash: 'QmX7Y8Z9...',
            accessDate: '2024-01-15T14:30:00'
        },
        {
            id: 2,
            patientId: 1,
            patientName: 'John Doe',
            title: 'ECG Report',
            type: 'diagnosis',
            date: '2024-01-14',
            description: 'Electrocardiogram showing normal sinus rhythm',
            ipfsHash: 'QmA1B2C3...',
            accessDate: '2024-01-14T11:20:00'
        },
        {
            id: 3,
            patientId: 2,
            patientName: 'Jane Smith',
            title: 'X-Ray Chest',
            type: 'imaging',
            date: '2024-01-12',
            description: 'Chest X-ray for routine checkup',
            ipfsHash: 'QmD4E5F6...',
            accessDate: '2024-01-12T09:15:00'
        }
    ],
    activities: [
        {
            id: 1,
            type: 'access',
            title: 'Record Accessed',
            description: 'Viewed Blood Test Results for John Doe',
            timestamp: '2024-01-15T14:30:00',
            txHash: '0x1234567890abcdef...'
        },
        {
            id: 2,
            type: 'access',
            title: 'Record Accessed',
            description: 'Viewed ECG Report for John Doe',
            timestamp: '2024-01-14T11:20:00',
            txHash: '0xabcdef1234567890...'
        },
        {
            id: 3,
            type: 'permission',
            title: 'Access Granted',
            description: 'Jane Smith granted you access to her records',
            timestamp: '2024-01-12T08:00:00',
            txHash: '0x9876543210fedcba...'
        }
    ]
};

// ===== Initialize Dashboard =====
function initializeDashboard() {
    updateStats();
    loadRecentPatients();
    loadRecentActivity();
}

function updateStats() {
    document.getElementById('totalPatients').textContent = mockData.patients.length;
    document.getElementById('totalRecords').textContent = mockData.records.length;
    document.getElementById('pendingRequests').textContent = mockData.pendingRequests.filter(r => r.status === 'pending').length;
    
    // Count approvals today
    const today = new Date().toISOString().split('T')[0];
    const approvedToday = mockData.activities.filter(a => 
        a.type === 'permission' && a.timestamp.startsWith(today)
    ).length;
    document.getElementById('approvedToday').textContent = approvedToday;
}

function loadRecentPatients() {
    const patientList = document.getElementById('recentPatientsList');
    if (!patientList) return;
    
    const recentPatients = mockData.patients.slice(0, 5);
    
    if (recentPatients.length === 0) {
        patientList.innerHTML = '<div class="empty-state"><p>No patients yet</p></div>';
        return;
    }
    
    patientList.innerHTML = recentPatients.map(patient => `
        <div class="activity-item" style="cursor: pointer;" onclick="viewPatientDetails(${patient.id})">
            <div class="activity-icon blue">
                <i class="fas fa-user"></i>
            </div>
            <div class="activity-content">
                <h4>${patient.name}</h4>
                <p>${patient.recordCount} records • Last visit: ${window.DashboardCommon.formatDate(patient.lastVisit)}</p>
            </div>
            <div class="activity-time">
                <span class="status-badge active">Active</span>
            </div>
        </div>
    `).join('');
}

function loadRecentActivity() {
    const activityList = document.getElementById('recentActivityList');
    if (!activityList) return;
    
    const recentActivities = mockData.activities.slice(0, 5);
    
    if (recentActivities.length === 0) {
        activityList.innerHTML = '<div class="empty-state"><p>No recent activity</p></div>';
        return;
    }
    
    activityList.innerHTML = recentActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${getActivityColor(activity.type)}">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <h4>${activity.title}</h4>
                <p>${activity.description}</p>
            </div>
            <div class="activity-time">${window.DashboardCommon.timeAgo(activity.timestamp)}</div>
        </div>
    `).join('');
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
    document.getElementById('fullName').value = mockData.profile.fullName;
    document.getElementById('email').value = mockData.profile.email;
    document.getElementById('designation').value = mockData.profile.designation;
    document.getElementById('licenseNumber').value = mockData.profile.licenseNumber;
    document.getElementById('phone').value = mockData.profile.phone;
    document.getElementById('hospital').value = mockData.profile.hospital;
    document.getElementById('specialization').value = mockData.profile.specialization;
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
        mockData.profile.fullName = document.getElementById('fullName').value;
        mockData.profile.designation = document.getElementById('designation').value;
        mockData.profile.phone = document.getElementById('phone').value;
        mockData.profile.hospital = document.getElementById('hospital').value;
        mockData.profile.specialization = document.getElementById('specialization').value;
        
        disableProfileEdit();
        window.DashboardCommon.showNotification('Profile updated successfully!', 'success');
    }, 1500);
}

// ===== Patients Management =====
function initializePatients() {
    loadPatients();
}

function loadPatients() {
    const patientsGrid = document.getElementById('patientsGrid');
    if (!patientsGrid) return;
    
    if (mockData.patients.length === 0) {
        patientsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No Patients Yet</h3>
                <p>Request access to patient records to get started</p>
            </div>
        `;
        return;
    }
    
    patientsGrid.innerHTML = mockData.patients.map(patient => `
        <div class="record-card" onclick="viewPatientRecords(${patient.id})">
            <div class="record-card-header">
                <div class="record-icon">
                    <i class="fas fa-user"></i>
                </div>
                <div class="record-info">
                    <h4>${patient.name}</h4>
                    <p>${patient.age} years • ${patient.bloodGroup}</p>
                </div>
            </div>
            <div class="record-meta">
                <span><i class="fas fa-envelope"></i> ${patient.email}</span>
                <span><i class="fas fa-file-medical"></i> ${patient.recordCount} Records</span>
                <span><i class="fas fa-calendar"></i> Last Visit: ${window.DashboardCommon.formatDate(patient.lastVisit)}</span>
                <span class="status-badge active"><i class="fas fa-check-circle"></i> ${patient.status}</span>
            </div>
        </div>
    `).join('');
}

window.viewPatientDetails = function(patientId) {
    const patient = mockData.patients.find(p => p.id === patientId);
    if (!patient) return;
    
    window.DashboardCommon.showNotification(`Viewing details for ${patient.name}`, 'info');
    // Switch to records view filtered by this patient
    document.querySelector('.nav-item[data-section="records"]').click();
    setTimeout(() => {
        const patientFilter = document.getElementById('patientFilter');
        if (patientFilter) {
            patientFilter.value = patientId;
            filterRecordsByPatient(patientId);
        }
    }, 100);
};

window.viewPatientRecords = function(patientId) {
    viewPatientDetails(patientId);
};

// ===== Request Access =====
function initializeRequestAccess() {
    const requestForm = document.getElementById('requestForm');
    
    if (requestForm) {
        requestForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitAccessRequest();
        });
    }
    
    loadPendingRequests();
    
    // Populate patient filter
    populatePatientFilter();
}

function submitAccessRequest() {
    const patientId = document.getElementById('patientId').value;
    const reason = document.getElementById('requestReason').value;
    const duration = document.getElementById('accessDuration').value;
    
    window.DashboardCommon.showNotification('Submitting request to blockchain...', 'info');
    
    setTimeout(() => {
        const newRequest = {
            id: mockData.pendingRequests.length + 1,
            patientName: 'Patient ' + patientId,
            patientEmail: patientId,
            reason: reason,
            requestDate: new Date().toISOString(),
            duration: parseInt(duration),
            status: 'pending'
        };
        
        mockData.pendingRequests.push(newRequest);
        
        mockData.activities.unshift({
            id: mockData.activities.length + 1,
            type: 'permission',
            title: 'Access Request Sent',
            description: `Requested access to ${patientId}'s records`,
            timestamp: new Date().toISOString(),
            txHash: window.DashboardCommon.generateTxHash()
        });
        
        document.getElementById('requestForm').reset();
        updateStats();
        loadPendingRequests();
        loadRecentActivity();
        
        window.DashboardCommon.showNotification('Access request sent successfully!', 'success');
    }, 2000);
}

function loadPendingRequests() {
    const pendingList = document.getElementById('pendingRequestsList');
    if (!pendingList) return;
    
    const pending = mockData.pendingRequests.filter(r => r.status === 'pending');
    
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
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(request.patientName)}&background=2563eb&color=fff" 
                     alt="${request.patientName}" class="request-avatar">
                <div class="request-info">
                    <h4>${request.patientName}</h4>
                    <p>${request.patientEmail}</p>
                </div>
            </div>
            <div class="request-body">
                <p><strong>Reason:</strong> ${request.reason}</p>
                <div class="request-meta">
                    <span><i class="fas fa-clock"></i> ${window.DashboardCommon.timeAgo(request.requestDate)}</span>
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
}

// ===== Records Management =====
function initializeRecords() {
    loadRecords();
    populatePatientFilter();
    
    const patientFilter = document.getElementById('patientFilter');
    if (patientFilter) {
        patientFilter.addEventListener('change', function() {
            if (this.value === 'all') {
                loadRecords();
            } else {
                filterRecordsByPatient(parseInt(this.value));
            }
        });
    }
}

function populatePatientFilter() {
    const patientFilter = document.getElementById('patientFilter');
    if (!patientFilter) return;
    
    const options = mockData.patients.map(patient => 
        `<option value="${patient.id}">${patient.name}</option>`
    ).join('');
    
    patientFilter.innerHTML = '<option value="all">All Patients</option>' + options;
}

function loadRecords() {
    const recordsGrid = document.getElementById('recordsGrid');
    if (!recordsGrid) return;
    
    if (mockData.records.length === 0) {
        recordsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-file-medical"></i>
                <h3>No Records Available</h3>
                <p>You don't have access to any patient records yet</p>
            </div>
        `;
        return;
    }
    
    recordsGrid.innerHTML = mockData.records.map(record => `
        <div class="record-card" onclick="viewRecord(${record.id})">
            <div class="record-card-header">
                <div class="record-icon">
                    <i class="fas fa-${getRecordIcon(record.type)}"></i>
                </div>
                <div class="record-info">
                    <h4>${record.title}</h4>
                    <p>${record.patientName}</p>
                </div>
            </div>
            <div class="record-meta">
                <span><i class="fas fa-calendar"></i> ${window.DashboardCommon.formatDate(record.date)}</span>
                <span><i class="fas fa-lock"></i> AES-128 Encrypted</span>
                <span><i class="fas fa-eye"></i> Accessed: ${window.DashboardCommon.formatDate(record.accessDate)}</span>
                <span><i class="fas fa-fingerprint"></i> IPFS: ${record.ipfsHash.substring(0, 10)}...</span>
            </div>
        </div>
    `).join('');
}

function filterRecordsByPatient(patientId) {
    const recordsGrid = document.getElementById('recordsGrid');
    if (!recordsGrid) return;
    
    const filteredRecords = mockData.records.filter(r => r.patientId === patientId);
    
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
        <div class="record-card" onclick="viewRecord(${record.id})">
            <div class="record-card-header">
                <div class="record-icon">
                    <i class="fas fa-${getRecordIcon(record.type)}"></i>
                </div>
                <div class="record-info">
                    <h4>${record.title}</h4>
                    <p>${record.type.charAt(0).toUpperCase() + record.type.slice(1)}</p>
                </div>
            </div>
            <div class="record-meta">
                <span><i class="fas fa-calendar"></i> ${window.DashboardCommon.formatDate(record.date)}</span>
                <span><i class="fas fa-lock"></i> AES-128 Encrypted</span>
                <span><i class="fas fa-eye"></i> Accessed: ${window.DashboardCommon.formatDate(record.accessDate)}</span>
                <span><i class="fas fa-fingerprint"></i> IPFS: ${record.ipfsHash.substring(0, 10)}...</span>
            </div>
        </div>
    `).join('');
}

function viewRecord(recordId) {
    const record = mockData.records.find(r => r.id === recordId);
    if (!record) return;
    
    const modal = document.getElementById('recordModal');
    const modalTitle = document.getElementById('modalRecordTitle');
    const modalContent = document.getElementById('modalRecordContent');
    
    modalTitle.textContent = record.title;
    modalContent.innerHTML = `
        <div class="record-details">
            <div class="detail-row">
                <strong>Patient:</strong>
                <span>${record.patientName}</span>
            </div>
            <div class="detail-row">
                <strong>Type:</strong>
                <span>${record.type.charAt(0).toUpperCase() + record.type.slice(1)}</span>
            </div>
            <div class="detail-row">
                <strong>Date:</strong>
                <span>${window.DashboardCommon.formatDate(record.date)}</span>
            </div>
            <div class="detail-row">
                <strong>Description:</strong>
                <span>${record.description}</span>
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
                <strong>Last Accessed:</strong>
                <span>${window.DashboardCommon.formatDateTime(record.accessDate)}</span>
            </div>
            <div class="detail-row">
                <strong>Blockchain Status:</strong>
                <span style="color: var(--success);"><i class="fas fa-check-circle"></i> Verified on Ethereum</span>
            </div>
        </div>
        <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--gray-200);">
            <button class="btn btn-primary" onclick="downloadRecord(${recordId})">
                <i class="fas fa-download"></i> Download & Decrypt
            </button>
            <button class="btn btn-secondary" onclick="closeRecordModal()">
                <i class="fas fa-times"></i> Close
            </button>
        </div>
    `;
    
    modal.classList.add('active');
    
    // Log access
    mockData.activities.unshift({
        id: mockData.activities.length + 1,
        type: 'access',
        title: 'Record Accessed',
        description: `Viewed ${record.title} for ${record.patientName}`,
        timestamp: new Date().toISOString(),
        txHash: window.DashboardCommon.generateTxHash()
    });
    
    loadRecentActivity();
}

function closeRecordModal() {
    const modal = document.getElementById('recordModal');
    modal.classList.remove('active');
}

function downloadRecord(recordId) {
    const record = mockData.records.find(r => r.id === recordId);
    if (!record) return;
    
    window.DashboardCommon.showNotification('Decrypting and downloading record...', 'info');
    
    setTimeout(() => {
        window.DashboardCommon.showNotification('Record downloaded successfully!', 'success');
        closeRecordModal();
    }, 2000);
}

// Close modal handlers
document.getElementById('closeModal')?.addEventListener('click', closeRecordModal);
document.getElementById('recordModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeRecordModal();
    }
});

// ===== Helper Functions =====
function getActivityIcon(type) {
    const icons = {
        access: 'eye',
        permission: 'key',
        request: 'paper-plane'
    };
    return icons[type] || 'circle';
}

function getActivityColor(type) {
    const colors = {
        access: 'green',
        permission: 'blue',
        request: 'orange'
    };
    return colors[type] || 'blue';
}

function getRecordIcon(type) {
    const icons = {
        lab: 'flask',
        prescription: 'prescription',
        imaging: 'x-ray',
        diagnosis: 'stethoscope',
        other: 'file-medical'
    };
    return icons[type] || 'file-medical';
}

// ===== Load Mock Data =====
function loadMockData() {
    console.log('Doctor Dashboard loaded with mock data');
    console.log('Total Patients:', mockData.patients.length);
    console.log('Total Records:', mockData.records.length);
    console.log('Pending Requests:', mockData.pendingRequests.filter(r => r.status === 'pending').length);
}
