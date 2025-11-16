// ===== Registration JavaScript =====

document.addEventListener('DOMContentLoaded', function() {
    initializeRegistration();
});

function initializeRegistration() {
    const registerForm = document.getElementById('registerForm');
    const roleSelect = document.getElementById('role');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');
    const metamaskRegisterBtn = document.getElementById('metamaskRegisterBtn');

    // Role-based field display
    if (roleSelect) {
        roleSelect.addEventListener('change', function() {
            showRoleSpecificFields(this.value);
        });
    }

    // Password visibility toggles
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', function() {
            togglePasswordVisibility('password', this);
        });
    }

    if (toggleConfirmPasswordBtn) {
        toggleConfirmPasswordBtn.addEventListener('click', function() {
            togglePasswordVisibility('confirmPassword', this);
        });
    }

    // Form submission
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegistration();
        });
    }

    // MetaMask registration
    if (metamaskRegisterBtn) {
        metamaskRegisterBtn.addEventListener('click', function() {
            handleMetaMaskRegistration();
        });
    }

    // Real-time password validation
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    if (passwordInput && confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            validatePasswordMatch();
        });
    }
}

// Show/hide role-specific fields
function showRoleSpecificFields(role) {
    const doctorFields = document.getElementById('doctorFields');
    const staffFields = document.getElementById('staffFields');
    const patientFields = document.getElementById('patientFields');

    // Hide all additional fields
    doctorFields.style.display = 'none';
    staffFields.style.display = 'none';
    patientFields.style.display = 'none';

    // Show relevant fields based on role
    if (role === 'doctor') {
        doctorFields.style.display = 'block';
        document.getElementById('specialty').required = true;
        document.getElementById('licenseNumber').required = true;
    } else if (role === 'staff') {
        staffFields.style.display = 'block';
        document.getElementById('department').required = true;
        document.getElementById('employeeId').required = true;
    } else if (role === 'patient') {
        patientFields.style.display = 'block';
        document.getElementById('dateOfBirth').required = true;
    }
}

// Toggle password visibility
function togglePasswordVisibility(inputId, button) {
    const input = document.getElementById(inputId);
    const icon = button.querySelector('i');

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Validate password match
function validatePasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const confirmPasswordInput = document.getElementById('confirmPassword');

    if (confirmPassword && password !== confirmPassword) {
        confirmPasswordInput.setCustomValidity('Passwords do not match');
        confirmPasswordInput.style.borderColor = '#ef4444';
    } else {
        confirmPasswordInput.setCustomValidity('');
        confirmPasswordInput.style.borderColor = '';
    }
}

// Handle registration
async function handleRegistration() {
    // Get form data
    const formData = {
        role: document.getElementById('role').value,
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        phone: document.getElementById('phone').value,
        terms: document.getElementById('terms').checked
    };

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }

    // Validate password strength
    if (formData.password.length < 8) {
        showNotification('Password must be at least 8 characters', 'error');
        return;
    }

    // Validate terms acceptance
    if (!formData.terms) {
        showNotification('Please accept the terms and conditions', 'error');
        return;
    }

    // Add role-specific data
    if (formData.role === 'doctor') {
        formData.specialty = document.getElementById('specialty').value;
        formData.licenseNumber = document.getElementById('licenseNumber').value;
    } else if (formData.role === 'staff') {
        formData.department = document.getElementById('department').value;
        formData.employeeId = document.getElementById('employeeId').value;
    } else if (formData.role === 'patient') {
        formData.dateOfBirth = document.getElementById('dateOfBirth').value;
        formData.bloodGroup = document.getElementById('bloodGroup').value;
    }

    // Show loading
    showNotification('Creating your account...', 'info');

    // Simulate registration process
    setTimeout(async () => {
        // In a real application, this would send data to backend
        // For now, we'll store in localStorage
        const users = JSON.parse(localStorage.getItem('ehr_users') || '[]');

        // Check if email already exists
        if (users.some(user => user.email === formData.email)) {
            showNotification('Email already registered', 'error');
            return;
        }

        // Send registration data to backend API
        try {
            const response = await fetch('/api/auth.php?action=register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password, // Send plain password - backend will hash it
                    name: formData.fullName,
                    role: formData.role,
                    phone: formData.phone,
                    ...getRoleSpecificData(formData)
                })
            });

            const result = await response.json();

            if (result.success) {
                // Also store in localStorage for demo/offline mode
                const users = JSON.parse(localStorage.getItem('ehr_users') || '[]');
                
                const newUser = {
                    id: result.data.user.id || Date.now(),
                    role: formData.role,
                    fullName: formData.fullName,
                    email: formData.email,
                    password: formData.password, // Store plain for demo mode only
                    phone: formData.phone,
                    createdAt: new Date().toISOString(),
                    registeredViaAPI: true,
                    ...getRoleSpecificData(formData)
                };

                users.push(newUser);
                localStorage.setItem('ehr_users', JSON.stringify(users));

                // Success
                showNotification('Account created successfully! Redirecting to login...', 'success');

                // Clear any existing session before redirecting to login
                sessionStorage.clear();

                // Redirect to login after 2 seconds
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                throw new Error(result.message || 'Registration failed');
            }
        } catch (error) {
            console.error('API registration failed, using localStorage fallback:', error);
            
            // Fallback to localStorage only (for offline/demo mode)
            const users = JSON.parse(localStorage.getItem('ehr_users') || '[]');
            
            const newUser = {
                id: Date.now(),
                role: formData.role,
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password, // Plain password for demo mode
                phone: formData.phone,
                createdAt: new Date().toISOString(),
                offlineMode: true,
                ...getRoleSpecificData(formData)
            };

            users.push(newUser);
            localStorage.setItem('ehr_users', JSON.stringify(users));

            // Success
            showNotification('Account created successfully (offline mode)! Redirecting to login...', 'success');

            // Clear any existing session before redirecting to login
            sessionStorage.clear();

            // Redirect to login after 2 seconds
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }

    }, 1500);
}

// Get role-specific data
function getRoleSpecificData(formData) {
    const data = {};

    if (formData.role === 'doctor') {
        data.specialty = formData.specialty;
        data.licenseNumber = formData.licenseNumber;
    } else if (formData.role === 'staff') {
        data.department = formData.department;
        data.employeeId = formData.employeeId;
    } else if (formData.role === 'patient') {
        data.dateOfBirth = formData.dateOfBirth;
        data.bloodGroup = formData.bloodGroup;
        data.gender = 'Not specified';
        data.address = '';
    }

    return data;
}

// Handle MetaMask registration
async function handleMetaMaskRegistration() {
    if (typeof window.ethereum === 'undefined') {
        showNotification('MetaMask is not installed. Please install MetaMask to continue.', 'error');
        return;
    }

    try {
        showNotification('Connecting to MetaMask...', 'info');

        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const account = accounts[0];

        // Get role
        const role = document.getElementById('role').value;
        if (!role) {
            showNotification('Please select a role first', 'error');
            return;
        }

        // Create signature message
        const message = `Register for EHR System as ${role}\nAddress: ${account}\nTimestamp: ${new Date().toISOString()}`;

        // Request signature
        const signature = await window.ethereum.request({
            method: 'personal_sign',
            params: [message, account]
        });

        showNotification('MetaMask signature received!', 'success');

        // In a real application, send this to backend for verification
        // For now, we'll create a user with MetaMask address
        const users = JSON.parse(localStorage.getItem('ehr_users') || '[]');

        // Check if address already registered
        if (users.some(user => user.ethereumAddress === account)) {
            showNotification('This MetaMask address is already registered', 'error');
            return;
        }

        const newUser = {
            id: Date.now(),
            role: role,
            fullName: 'MetaMask User',
            email: `${account.substring(0, 10)}@metamask.user`,
            ethereumAddress: account,
            signature: signature,
            createdAt: new Date().toISOString(),
            authMethod: 'metamask'
        };

        users.push(newUser);
        localStorage.setItem('ehr_users', JSON.stringify(users));

        showNotification('Account created with MetaMask! Redirecting...', 'success');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);

    } catch (error) {
        console.error('MetaMask registration error:', error);
        if (error.code === 4001) {
            showNotification('MetaMask signature rejected', 'error');
        } else {
            showNotification('MetaMask registration failed: ' + error.message, 'error');
        }
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    if (!container) return;

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icon = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    }[type] || 'fa-info-circle';

    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;

    container.appendChild(notification);

    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 10);

    // Remove after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Email validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Phone validation
function validatePhone(phone) {
    const re = /^[\d\s\-\+\(\)]+$/;
    return re.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

// Password strength checker
function checkPasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    return {
        score: strength,
        label: strength < 3 ? 'Weak' : strength < 5 ? 'Medium' : 'Strong'
    };
}

console.log('✅ Registration page initialized');
