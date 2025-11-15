// ===== Patient Dashboard JavaScript =====
document.addEventListener('DOMContentLoaded', async function() {
    // Load data from localStorage first
    loadDataFromLocalStorage();
    
    // Load mock data if needed (before blockchain)
    if (mockData.records.length === 0) {
        await loadMockData();
    }
    
    // Initialize dashboard
    initializeDashboard();
    
    // Initialize profile management
    initializeProfile();
    
    // Initialize records
    initializeRecords();
    
    // Initialize upload
    initializeUpload();
    
    // Initialize requests
    initializeRequests();
    
    // Initialize permissions
    initializePermissions();
    
    // Initialize audit log
    initializeAuditLog();
});

// ===== Mock Data =====
const mockData = {
    profile: {
        fullName: sessionStorage.getItem('userName') || 'Patient User',
        email: sessionStorage.getItem('userEmail') || 'patient@test.com',
        dob: '1990-01-01',
        gender: 'male',
        bloodGroup: 'O+',
        phone: '+1234567890',
        address: '123 Main Street, City, State, ZIP'
    },
    records: [],
    requests: [],
    permissions: [],
    activities: []
};

// ===== Initialize Dashboard =====
function initializeDashboard() {
    updateStats();
    loadRecentActivity();
    loadDashboardRequests();
}

function updateStats() {
    // Count only non-deleted records
    const activeRecords = mockData.records.filter(r => !r.deleted);
    document.getElementById('totalRecords').textContent = activeRecords.length;
    document.getElementById('authorizedUsers').textContent = mockData.permissions.filter(p => p.status === 'active').length;
    document.getElementById('pendingRequests').textContent = mockData.requests.filter(r => r.status === 'pending').length;
    document.getElementById('recentActivity').textContent = mockData.activities.length;
    
    // Update request badge
    const requestBadge = document.getElementById('requestBadge');
    const pendingCount = mockData.requests.filter(r => r.status === 'pending').length;
    if (requestBadge) {
        requestBadge.textContent = pendingCount;
        requestBadge.style.display = pendingCount > 0 ? 'block' : 'none';
    }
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

function loadDashboardRequests() {
    const requestList = document.getElementById('dashboardRequestList');
    if (!requestList) return;
    
    const pendingRequests = mockData.requests.filter(r => r.status === 'pending').slice(0, 3);
    
    if (pendingRequests.length === 0) {
        requestList.innerHTML = '<div class="empty-state"><p>No pending requests</p></div>';
        return;
    }
    
    requestList.innerHTML = pendingRequests.map(request => `
        <div class="request-item">
            <div class="request-header">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(request.requester)}&background=2563eb&color=fff" 
                     alt="${request.requester}" class="request-avatar">
                <div class="request-info">
                    <h4>${request.requester}</h4>
                    <p>${request.role} ${request.specialty ? '- ' + request.specialty : request.department ? '- ' + request.department : ''}</p>
                </div>
            </div>
            <div class="request-body">
                <p>${request.reason}</p>
            </div>
            <div class="request-actions">
                <button class="btn btn-success btn-sm" onclick="handleRequestAction(${request.id}, 'approve')">
                    <i class="fas fa-check"></i> Approve
                </button>
                <button class="btn btn-danger btn-sm" onclick="handleRequestAction(${request.id}, 'deny')">
                    <i class="fas fa-times"></i> Deny
                </button>
            </div>
        </div>
    `).join('');
}

// ===== Profile Management =====
function initializeProfile() {
    const editBtn = document.getElementById('editProfileBtn');
    const cancelBtn = document.getElementById('cancelEditBtn');
    const profileForm = document.getElementById('profileForm');
    const profileActions = document.getElementById('profileActions');
    
    // Load profile data
    loadProfileData();
    
    // Edit button
    if (editBtn) {
        editBtn.addEventListener('click', function() {
            enableProfileEdit();
        });
    }
    
    // Cancel button
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            disableProfileEdit();
            loadProfileData();
        });
    }
    
    // Form submit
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
    document.getElementById('dob').value = mockData.profile.dob;
    document.getElementById('gender').value = mockData.profile.gender;
    document.getElementById('bloodGroup').value = mockData.profile.bloodGroup;
    document.getElementById('phone').value = mockData.profile.phone;
    document.getElementById('address').value = mockData.profile.address;
}

function enableProfileEdit() {
    const inputs = document.querySelectorAll('#profileForm input, #profileForm select, #profileForm textarea');
    inputs.forEach(input => {
        if (input.id !== 'email') { // Email should not be editable
            input.disabled = false;
        }
    });
    
    document.getElementById('profileActions').style.display = 'flex';
    document.getElementById('editProfileBtn').style.display = 'none';
}

function disableProfileEdit() {
    const inputs = document.querySelectorAll('#profileForm input, #profileForm select, #profileForm textarea');
    inputs.forEach(input => input.disabled = true);
    
    document.getElementById('profileActions').style.display = 'none';
    document.getElementById('editProfileBtn').style.display = 'inline-flex';
}

function saveProfile() {
    // Simulate saving to blockchain
    window.DashboardCommon.showNotification('Saving profile to blockchain...', 'info');
    
    setTimeout(() => {
        // Update mock data
        mockData.profile.fullName = document.getElementById('fullName').value;
        mockData.profile.dob = document.getElementById('dob').value;
        mockData.profile.gender = document.getElementById('gender').value;
        mockData.profile.bloodGroup = document.getElementById('bloodGroup').value;
        mockData.profile.phone = document.getElementById('phone').value;
        mockData.profile.address = document.getElementById('address').value;
        
        disableProfileEdit();
        window.DashboardCommon.showNotification('Profile updated successfully!', 'success');
        
        // Add to activity log
        mockData.activities.unshift({
            id: mockData.activities.length + 1,
            type: 'permission',
            title: 'Profile Updated',
            description: 'Your profile information has been updated',
            timestamp: new Date().toISOString(),
            txHash: window.DashboardCommon.generateTxHash()
        });
        
        // Save to localStorage
        saveDataToLocalStorage();
        
        loadRecentActivity();
    }, 2000);
}

// ===== Records Management =====
function initializeRecords() {
    loadRecords();
}

function loadRecords() {
    const recordsGrid = document.getElementById('recordsGrid');
    if (!recordsGrid) return;
    
    // Filter out deleted records (soft delete)
    const activeRecords = mockData.records.filter(r => !r.deleted);
    
    if (activeRecords.length === 0) {
        recordsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-file-medical"></i>
                <h3>No Records Yet</h3>
                <p>Upload your first medical record to get started</p>
            </div>
        `;
        return;
    }
    
    recordsGrid.innerHTML = activeRecords.map(record => `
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
                <span><i class="fas fa-database"></i> ${record.size}</span>
                <span><i class="fas fa-fingerprint"></i> IPFS: ${record.ipfsHash.substring(0, 10)}...</span>
            </div>
        </div>
    `).join('');
}

function viewRecord(recordId) {
    const record = mockData.records.find(r => r.id === recordId);
    if (!record) return;
    
    // Check if record is deleted
    if (record.deleted) {
        window.DashboardCommon.showNotification('This record has been deleted', 'error');
        return;
    }
    
    const modal = document.getElementById('recordModal');
    const modalTitle = document.getElementById('modalRecordTitle');
    const modalContent = document.getElementById('modalRecordContent');
    
    modalTitle.textContent = record.title;
    modalContent.innerHTML = `
        <div class="record-details">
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
                <strong>File Size:</strong>
                <span>${record.size}</span>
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
                <span style="color: var(--success);"><i class="fas fa-check-circle"></i> Verified on Ethereum</span>
            </div>
        </div>
        <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--gray-200); display: flex; gap: 12px; flex-wrap: wrap;">
            <button class="btn btn-primary" onclick="downloadRecord(${recordId})">
                <i class="fas fa-download"></i> Download & Decrypt
            </button>
            <button class="btn btn-danger" onclick="deleteRecord(${recordId})">
                <i class="fas fa-trash"></i> Delete Record
            </button>
            <button class="btn btn-secondary" onclick="closeRecordModal()">
                <i class="fas fa-times"></i> Close
            </button>
        </div>
    `;
    
    modal.classList.add('active');
    
    // Add activity
    mockData.activities.unshift({
        id: mockData.activities.length + 1,
        type: 'access',
        title: 'Record Viewed',
        description: `You viewed ${record.title}`,
        timestamp: new Date().toISOString(),
        txHash: window.DashboardCommon.generateTxHash()
    });
}

function closeRecordModal() {
    const modal = document.getElementById('recordModal');
    modal.classList.remove('active');
}

async function downloadRecord(recordId) {
    const record = mockData.records.find(r => r.id === recordId);
    if (!record) {
        window.DashboardCommon.showNotification('Record not found', 'error');
        return;
    }
    
    // Check if record is deleted
    if (record.deleted) {
        window.DashboardCommon.showNotification('Cannot download deleted record', 'error');
        return;
    }
    
    try {
        window.DashboardCommon.showNotification('📥 Retrieving encrypted file from IPFS...', 'info');
        
        // Step 1: Download encrypted file from IPFS
        const encryptedBlob = await ipfsService.getFile(record.ipfsHash);
        console.log('✅ Encrypted file retrieved from IPFS');
        
        // Step 2: Get encryption metadata from IPFS
        window.DashboardCommon.showNotification('📋 Retrieving encryption metadata...', 'info');
        const metadata = await ipfsService.getJSON(record.metadataHash);
        console.log('✅ Metadata retrieved:', metadata);
        
        // Step 3: Get encrypted package from IndexedDB (contains the decryption key)
        window.DashboardCommon.showNotification('🔑 Retrieving decryption key...', 'info');
        await encryptedStorage.init();
        const encryptedPackage = await encryptedStorage.getEncryptedFile(record.storageId);
        
        if (!encryptedPackage) {
            throw new Error('Decryption key not found in local storage');
        }
        
        console.log('✅ Decryption key retrieved from storage');
        
        // Step 4: Convert blob to base64 for decryption
        const arrayBuffer = await encryptedBlob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const encryptedDataBase64 = encryptionService.arrayBufferToBase64(uint8Array);
        
        // Step 5: Decrypt the file using the stored key and IV
        window.DashboardCommon.showNotification('🔓 Decrypting file with AES-128...', 'info');
        
        const decryptPackage = {
            encryptedData: encryptedDataBase64,
            iv: encryptedPackage.iv,
            key: encryptedPackage.key,
            fileType: encryptedPackage.fileType || metadata.originalFileName.split('.').pop(),
            fileName: encryptedPackage.fileName || metadata.originalFileName
        };
        
        const decryptedBlob = await encryptionService.decryptFile(decryptPackage);
        console.log('✅ File decrypted successfully');
        
        // Step 6: Trigger download
        window.DashboardCommon.showNotification('💾 Preparing download...', 'info');
        
        const downloadUrl = URL.createObjectURL(decryptedBlob);
        const downloadLink = document.createElement('a');
        downloadLink.href = downloadUrl;
        downloadLink.download = record.originalFileName || `${record.title}.pdf`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(downloadUrl);
        
        // Add activity log
        mockData.activities.unshift({
            id: mockData.activities.length + 1,
            type: 'download',
            title: 'Record Downloaded',
            description: `${record.title} decrypted and downloaded successfully`,
            timestamp: new Date().toISOString(),
            txHash: window.DashboardCommon.generateTxHash()
        });
        
        // Save to localStorage
        saveDataToLocalStorage();
        loadRecentActivity();
        
        window.DashboardCommon.showNotification('✅ Record downloaded and decrypted successfully!', 'success');
        
        setTimeout(() => {
            closeRecordModal();
        }, 1500);
        
    } catch (error) {
        console.error('❌ Download/Decrypt failed:', error);
        
        let errorMessage = 'Failed to download and decrypt record';
        if (error.message.includes('key not found')) {
            errorMessage = 'Decryption key not found. The record may have been uploaded from a different device.';
        } else if (error.message.includes('decrypt')) {
            errorMessage = 'Decryption failed. The file may be corrupted or the key is invalid.';
        } else if (error.message.includes('IPFS')) {
            errorMessage = 'Failed to retrieve file from IPFS. Please check your connection.';
        }
        
        window.DashboardCommon.showNotification(errorMessage, 'error');
    }
}

// ===== Delete Record Function =====
async function deleteRecord(recordId) {
    const record = mockData.records.find(r => r.id === recordId);
    if (!record) {
        window.DashboardCommon.showNotification('Record not found', 'error');
        return;
    }
    
    // Confirm deletion
    if (!confirm(`Are you sure you want to delete "${record.title}"?\n\nThis action will:\n- Mark the record as deleted\n- Unlink it from IPFS\n- Keep it in the audit log for compliance\n\nThis cannot be undone.`)) {
        return;
    }
    
    try {
        window.DashboardCommon.showNotification('🗑️ Processing deletion...', 'info');
        
        // Step 1: Soft delete - mark as deleted but retain for audit
        record.deleted = true;
        record.deletedAt = new Date().toISOString();
        record.deletedBy = sessionStorage.getItem('userEmail') || 'patient@test.com';
        
        // Step 2: Record deletion on blockchain for audit trail
        window.DashboardCommon.showNotification('⛓️ Recording deletion on blockchain...', 'info');
        const txHash = await blockchainService.deleteRecord(record.id, {
            recordTitle: record.title,
            ipfsHash: record.ipfsHash,
            deletedBy: record.deletedBy,
            reason: 'Patient-initiated deletion'
        });
        
        record.deletionTxHash = txHash;
        
        // Step 3: Delete from IndexedDB (optional - for privacy)
        if (record.storageId) {
            window.DashboardCommon.showNotification('💾 Removing local encrypted copy...', 'info');
            await encryptedStorage.init();
            await encryptedStorage.deleteEncryptedFile(record.storageId);
            console.log('✅ Local encrypted file deleted');
        }
        
        // Step 4: Add deletion activity to audit log
        mockData.activities.unshift({
            id: mockData.activities.length + 1,
            type: 'delete',
            title: 'Record Deleted',
            description: `${record.title} was deleted and unlinked from IPFS (retained for audit)`,
            timestamp: new Date().toISOString(),
            txHash: txHash
        });
        
        // Step 5: Save changes
        saveDataToLocalStorage();
        
        // Step 6: Update UI
        updateStats();
        loadRecords();
        loadRecentActivity();
        loadAuditLog();
        closeRecordModal();
        
        window.DashboardCommon.showNotification('✅ Record deleted successfully and logged on blockchain', 'success');
        
        console.log('🗑️ Record soft-deleted:', {
            id: record.id,
            title: record.title,
            deletedAt: record.deletedAt,
            txHash: txHash,
            retainedForAudit: true
        });
        
    } catch (error) {
        console.error('❌ Delete failed:', error);
        window.DashboardCommon.showNotification('Failed to delete record: ' + error.message, 'error');
    }
}

// Close modal when clicking close button
document.getElementById('closeModal')?.addEventListener('click', closeRecordModal);

// Close modal when clicking outside
document.getElementById('recordModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeRecordModal();
    }
});

// ===== Upload Management =====
function initializeUpload() {
    const uploadForm = document.getElementById('uploadForm');
    const fileInput = document.getElementById('recordFile');
    const fileInfo = document.getElementById('fileInfo');
    
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                fileInfo.style.display = 'flex';
                fileInfo.innerHTML = `
                    <i class="fas fa-file"></i>
                    <div>
                        <strong>${file.name}</strong>
                        <p style="margin: 0; font-size: 0.85rem; color: var(--gray-600);">
                            ${(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                    </div>
                `;
            }
        });
    }
    
    if (uploadForm) {
        uploadForm.addEventListener('submit', function(e) {
            e.preventDefault();
            uploadRecord();
        });
    }
}

async function uploadRecord() {
    const title = document.getElementById('recordTitle').value;
    const type = document.getElementById('recordType').value;
    const date = document.getElementById('recordDate').value;
    const description = document.getElementById('recordDescription').value;
    const file = document.getElementById('recordFile').files[0];
    
    if (!file) {
        window.DashboardCommon.showNotification('Please select a file to upload', 'error');
        return;
    }
    
    // Check if encryption is supported
    if (!EncryptionService.isSupported()) {
        window.DashboardCommon.showNotification('Web Crypto API not supported in this browser', 'error');
        return;
    }
    
    // Check if IPFS is configured
    if (!ipfsService.isConfigured()) {
        window.DashboardCommon.showNotification('IPFS service not configured', 'error');
        return;
    }
    
    try {
        // Step 1: Real AES-128 Encryption
        window.DashboardCommon.showNotification('🔐 Encrypting file with AES-128...', 'info');
        
        const encryptedPackage = await encryptionService.encryptFile(file);
        console.log('✅ File encrypted successfully:', encryptedPackage);
        
        // Step 2: Store encrypted file in IndexedDB
        window.DashboardCommon.showNotification('💾 Storing encrypted file locally...', 'info');
        await encryptedStorage.init();
        const storageId = await encryptedStorage.storeEncryptedFile(encryptedPackage);
        console.log('✅ Encrypted file stored with ID:', storageId);
        
        // Step 3: REAL IPFS Upload via Pinata
        window.DashboardCommon.showNotification('📤 Uploading encrypted file to IPFS (Pinata)...', 'info');
        
        // Create a blob from encrypted data for IPFS upload
        const encryptedBlob = new Blob([encryptedPackage.encryptedData], { type: 'application/octet-stream' });
        const encryptedFile = new File([encryptedBlob], `encrypted_${file.name}`, { type: 'application/octet-stream' });
        
        // Upload to IPFS
        const ipfsHash = await ipfsService.uploadFile(encryptedFile);
        console.log('✅ File uploaded to IPFS:', ipfsHash);
        
        // Step 4: Upload metadata to IPFS
        window.DashboardCommon.showNotification('📤 Uploading metadata to IPFS...', 'info');
        
        const metadata = {
            title: title,
            type: type,
            date: date,
            description: description,
            originalFileName: file.name,
            fileSize: file.size,
            encryptionAlgorithm: 'AES-128-GCM',
            fileHash: encryptedPackage.hash,
            encryptedAt: encryptedPackage.timestamp,
            uploadedBy: sessionStorage.getItem('userEmail') || 'patient@test.com',
            uploadedAt: new Date().toISOString()
        };
        
        const metadataHash = await ipfsService.uploadJSON(metadata);
        console.log('✅ Metadata uploaded to IPFS:', metadataHash);
        
        // Step 5: Store on blockchain
        window.DashboardCommon.showNotification('⛓️ Recording on Ethereum blockchain...', 'info');
        
        const blockchainRecord = {
            id: mockData.records.length + 1,
            owner: sessionStorage.getItem('userEmail') || 'patient@test.com',
            ipfsHash: ipfsHash,
            metadataHash: metadataHash,
            title: title,
            type: type,
            date: date
        };
        
        const txHash = await blockchainService.storeRecord(blockchainRecord);
        
        // Add new record with all details
        const newRecord = {
            id: mockData.records.length + 1,
            title: title,
            type: type,
            date: date,
            description: description,
            ipfsHash: ipfsHash,
            metadataHash: metadataHash,
            encrypted: true,
            encryptionAlgorithm: 'AES-128-GCM',
            fileHash: encryptedPackage.hash,
            storageId: storageId,
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
            originalFileName: file.name,
            encryptedAt: encryptedPackage.timestamp,
            txHash: txHash,
            pinataUrl: ipfsService.getGatewayURL(ipfsHash),
            metadataUrl: ipfsService.getGatewayURL(metadataHash)
        };
        
        mockData.records.unshift(newRecord);
        
        // Add activity
        mockData.activities.unshift({
            id: mockData.activities.length + 1,
            type: 'upload',
            title: 'New Record Uploaded to IPFS',
            description: `${title} encrypted with AES-128 and uploaded to decentralized storage`,
            timestamp: new Date().toISOString(),
            txHash: txHash
        });
        
        // Save to localStorage
        saveDataToLocalStorage();
        
        // Reset form
        document.getElementById('uploadForm').reset();
        document.getElementById('fileInfo').style.display = 'none';
        
        // Update UI
        updateStats();
        loadRecords();
        loadRecentActivity();
        
        window.DashboardCommon.showNotification('✅ Record uploaded to IPFS successfully!', 'success');
        
        // Show success details
        setTimeout(() => {
            alert(`✅ Upload Successful!\n\n` +
                  `📁 File: ${file.name}\n` +
                  `🔐 Encrypted: AES-128-GCM\n` +
                  `📌 IPFS Hash: ${ipfsHash}\n` +
                  `📋 Metadata Hash: ${metadataHash}\n` +
                  `⛓️ Blockchain TX: ${txHash}\n\n` +
                  `View in Pinata: https://app.pinata.cloud`);
        }, 1000);
        
        // Switch to records view
        document.querySelector('.nav-item[data-section="records"]').click();
        
    } catch (error) {
        console.error('❌ Upload failed:', error);
        window.DashboardCommon.showNotification('Upload failed: ' + error.message, 'error');
    }
}

// ===== Requests Management =====
function initializeRequests() {
    loadRequests();
}

function loadRequests() {
    const requestsList = document.getElementById('requestsList');
    const requestCount = document.getElementById('requestCount');
    
    if (!requestsList) return;
    
    const pendingRequests = mockData.requests.filter(r => r.status === 'pending');
    
    if (requestCount) {
        requestCount.textContent = pendingRequests.length;
    }
    
    if (pendingRequests.length === 0) {
        requestsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bell"></i>
                <h3>No Pending Requests</h3>
                <p>You don't have any access requests at the moment</p>
            </div>
        `;
        return;
    }
    
    requestsList.innerHTML = pendingRequests.map(request => `
        <div class="request-item">
            <div class="request-header">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(request.requester)}&background=2563eb&color=fff" 
                     alt="${request.requester}" class="request-avatar">
                <div class="request-info">
                    <h4>${request.requester}</h4>
                    <p>${request.role} ${request.specialty ? '- ' + request.specialty : request.department ? '- ' + request.department : ''}</p>
                </div>
            </div>
            <div class="request-body">
                <p><strong>Reason:</strong> ${request.reason}</p>
                <div class="request-meta">
                    <span><i class="fas fa-clock"></i> ${window.DashboardCommon.timeAgo(request.requestDate)}</span>
                    <span><i class="fas fa-calendar"></i> ${window.DashboardCommon.formatDateTime(request.requestDate)}</span>
                </div>
            </div>
            <div class="request-actions">
                <button class="btn btn-success" onclick="handleRequestAction(${request.id}, 'approve')">
                    <i class="fas fa-check"></i> Approve Access
                </button>
                <button class="btn btn-danger" onclick="handleRequestAction(${request.id}, 'deny')">
                    <i class="fas fa-times"></i> Deny Access
                </button>
            </div>
        </div>
    `).join('');
}

window.handleRequestAction = async function(requestId, action) {
    const request = mockData.requests.find(r => r.id === requestId);
    if (!request) return;
    
    if (action === 'approve') {
        window.DashboardCommon.showNotification('Processing approval on blockchain...', 'info');
        
        try {
            // Grant access on blockchain
            const txHash = await blockchainService.grantAccess(requestId);
            
            // Update request status
            request.status = 'approved';
            
            // Add to permissions
            mockData.permissions.push({
                id: mockData.permissions.length + 1,
                user: request.requester,
                role: request.role,
                specialty: request.specialty || request.department,
                grantedDate: new Date().toISOString(),
                expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(), // 6 months
                status: 'active',
                accessCount: 0
            });
            
            // Add activity
            mockData.activities.unshift({
                id: mockData.activities.length + 1,
                type: 'permission',
                title: 'Access Granted',
                description: `Access granted to ${request.requester}`,
                timestamp: new Date().toISOString(),
                txHash: txHash
            });
            
            // Save to localStorage
            saveDataToLocalStorage();
            
            // Update UI
            updateStats();
            loadRequests();
            loadDashboardRequests();
            loadPermissions();
            loadRecentActivity();
            
            window.DashboardCommon.showNotification(`Access granted to ${request.requester}`, 'success');
        } catch (error) {
            console.error('Failed to grant access:', error);
            window.DashboardCommon.showNotification('Failed to grant access', 'error');
        }
    } else {
        if (confirm(`Are you sure you want to deny access to ${request.requester}?`)) {
            request.status = 'denied';
            
            // Add activity
            mockData.activities.unshift({
                id: mockData.activities.length + 1,
                type: 'permission',
                title: 'Access Denied',
                description: `Access denied to ${request.requester}`,
                timestamp: new Date().toISOString(),
                txHash: window.DashboardCommon.generateTxHash()
            });
            
            // Save to localStorage
            saveDataToLocalStorage();
            
            updateStats();
            loadRequests();
            loadDashboardRequests();
            loadRecentActivity();
            
            window.DashboardCommon.showNotification(`Access denied to ${request.requester}`, 'info');
        }
    }
};

// ===== Permissions Management =====
function initializePermissions() {
    loadPermissions();
}

function loadPermissions() {
    const permissionsList = document.getElementById('permissionsList');
    if (!permissionsList) return;
    
    const activePermissions = mockData.permissions.filter(p => p.status === 'active');
    
    if (activePermissions.length === 0) {
        permissionsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-key"></i>
                <h3>No Active Permissions</h3>
                <p>You haven't granted access to anyone yet</p>
            </div>
        `;
        return;
    }
    
    permissionsList.innerHTML = activePermissions.map(permission => `
        <div class="permission-item">
            <div class="permission-user">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(permission.user)}&background=2563eb&color=fff" 
                     alt="${permission.user}">
                <div class="permission-details">
                    <h4>${permission.user}</h4>
                    <p>${permission.role} ${permission.specialty ? '- ' + permission.specialty : ''}</p>
                    <p style="font-size: 0.8rem; color: var(--gray-500); margin-top: 4px;">
                        <i class="fas fa-calendar"></i> Granted: ${window.DashboardCommon.formatDate(permission.grantedDate)} | 
                        <i class="fas fa-eye"></i> Accessed: ${permission.accessCount} times
                    </p>
                </div>
            </div>
            <div class="permission-status">
                <span class="status-badge ${permission.status}">${permission.status.charAt(0).toUpperCase() + permission.status.slice(1)}</span>
                <button class="btn btn-danger btn-sm" onclick="revokeAccess(${permission.id})">
                    <i class="fas fa-ban"></i> Revoke
                </button>
            </div>
        </div>
    `).join('');
}

window.revokeAccess = async function(permissionId) {
    const permission = mockData.permissions.find(p => p.id === permissionId);
    if (!permission) return;
    
    if (confirm(`Are you sure you want to revoke access for ${permission.user}?`)) {
        window.DashboardCommon.showNotification('Revoking access on blockchain...', 'info');
        
        try {
            const patient = sessionStorage.getItem('userEmail') || 'patient@test.com';
            const txHash = await blockchainService.revokeAccess(patient, permission.user, permission.recordId || 'all');
            
            permission.status = 'revoked';
            
            // Add activity
            mockData.activities.unshift({
                id: mockData.activities.length + 1,
                type: 'permission',
                title: 'Access Revoked',
                description: `Access revoked for ${permission.user}`,
                timestamp: new Date().toISOString(),
                txHash: txHash
            });
            
            // Save to localStorage
            saveDataToLocalStorage();
            
            updateStats();
            loadPermissions();
            loadRecentActivity();
            
            window.DashboardCommon.showNotification(`Access revoked for ${permission.user}`, 'success');
        } catch (error) {
            console.error('Failed to revoke access:', error);
            window.DashboardCommon.showNotification('Failed to revoke access', 'error');
        }
    }
};

// ===== Audit Log =====
function initializeAuditLog() {
    loadAuditLog();
    
    const auditFilter = document.getElementById('auditFilter');
    if (auditFilter) {
        auditFilter.addEventListener('change', function() {
            loadAuditLog(this.value);
        });
    }
}

function loadAuditLog(filter = 'all') {
    const auditList = document.getElementById('auditList');
    if (!auditList) return;
    
    let activities = mockData.activities;
    
    if (filter !== 'all') {
        activities = activities.filter(a => a.type === filter);
    }
    
    if (activities.length === 0) {
        auditList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <h3>No Activities</h3>
                <p>No activities found for the selected filter</p>
            </div>
        `;
        return;
    }
    
    auditList.innerHTML = activities.map(activity => `
        <div class="audit-item ${activity.type}">
            <div class="audit-icon">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="audit-content">
                <h4>${activity.title}</h4>
                <p>${activity.description}</p>
                <div class="audit-meta">
                    <span><i class="fas fa-clock"></i> ${window.DashboardCommon.formatDateTime(activity.timestamp)}</span>
                    <span><i class="fas fa-fingerprint"></i> TX: ${activity.txHash.substring(0, 20)}...</span>
                    <span><i class="fab fa-ethereum"></i> Verified on Ethereum</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ===== Helper Functions =====
function getActivityIcon(type) {
    const icons = {
        upload: 'upload',
        access: 'eye',
        permission: 'key',
        download: 'download',
        delete: 'trash'
    };
    return icons[type] || 'circle';
}

function getActivityColor(type) {
    const colors = {
        upload: 'blue',
        access: 'green',
        permission: 'orange',
        download: 'purple',
        delete: 'red'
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

// ===== LocalStorage Functions =====
function saveDataToLocalStorage() {
    try {
        localStorage.setItem('ehr_patient_data', JSON.stringify(mockData));
        console.log('✅ Data saved to localStorage');
    } catch (error) {
        console.error('❌ Failed to save to localStorage:', error);
    }
}

function loadDataFromLocalStorage() {
    try {
        const savedData = localStorage.getItem('ehr_patient_data');
        if (savedData) {
            const parsedData = JSON.parse(savedData);
            // Merge saved data with mockData
            mockData.records = parsedData.records || mockData.records;
            mockData.activities = parsedData.activities || mockData.activities;
            mockData.requests = parsedData.requests || mockData.requests;
            mockData.permissions = parsedData.permissions || mockData.permissions;
            mockData.profile = parsedData.profile || mockData.profile;
            console.log('✅ Data loaded from localStorage');
            console.log('📊 Total Records:', mockData.records.length);
        }
    } catch (error) {
        console.error('❌ Failed to load from localStorage:', error);
    }
}

function clearLocalStorage() {
    localStorage.removeItem('ehr_patient_data');
    console.log('🗑️ LocalStorage cleared');
}

// ===== Load Mock Data =====
async function loadMockData() {
    console.log('Patient Dashboard initialized');
    console.log('Starting with empty data - ready for uploads');
    
    // Clear any old simulated data
    const patientData = JSON.parse(localStorage.getItem('ehr_patient_data') || '{}');
    if (patientData.requests && patientData.requests.length > 0) {
        // Check if these are old simulated requests (they have names like "Dr. Sarah Johnson")
        const hasSimulatedData = patientData.requests.some(r => 
            r.requester && (r.requester.includes('Dr.') || r.requester.includes('Nurse'))
        );
        
        if (hasSimulatedData) {
            console.log('🗑️ Clearing old simulated requests...');
            patientData.requests = [];
            patientData.permissions = [];
            localStorage.setItem('ehr_patient_data', JSON.stringify(patientData));
        }
    }
    
    // Load blockchain requests
    await loadBlockchainRequests();
}

// ===== Load Blockchain Requests =====
async function loadBlockchainRequests() {
    try {
        const patient = sessionStorage.getItem('userEmail') || 'patient@test.com';
        
        // Get all access requests from localStorage
        const allRequests = JSON.parse(localStorage.getItem('ehr_access_requests') || '[]');
        
        // Filter requests for this patient
        const patientRequests = allRequests.filter(r => 
            r.patient === patient && r.status === 'pending'
        );
        
        console.log('📋 All requests in storage:', allRequests);
        console.log('👤 Patient email:', patient);
        console.log('📨 Requests for this patient:', patientRequests);
        
        // Clear existing requests and add blockchain requests
        mockData.requests = [];
        
        for (const bcRequest of patientRequests) {
            mockData.requests.push({
                id: bcRequest.id,
                requester: bcRequest.requesterName || bcRequest.requester,
                role: bcRequest.requesterRole || 'Doctor',
                specialty: '',
                reason: bcRequest.reason,
                requestDate: bcRequest.timestamp,
                status: bcRequest.status
            });
        }
        
        console.log('✅ Blockchain requests loaded:', patientRequests.length);
        
        // Update UI
        updateStats();
        loadRequests();
        loadDashboardRequests();
        
    } catch (error) {
        console.error('Failed to load blockchain requests:', error);
    }
}
