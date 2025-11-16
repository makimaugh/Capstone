// ===== Login Form Handler =====
document.addEventListener('DOMContentLoaded', function() {
    // Get form elements
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const userRoleSelect = document.getElementById('userRole');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const rememberMeCheckbox = document.getElementById('rememberMe');
    
    // Get message elements
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const successMessage = document.getElementById('successMessage');
    const successText = document.getElementById('successText');

    // ===== Toggle Password Visibility =====
    togglePasswordBtn.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Toggle icon
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    });

    // ===== Form Validation Functions =====
    function validateEmail(email) {
        // Check if it's a valid email or username (at least 3 characters)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email) || email.length >= 3;
    }

    function validatePassword(password) {
        // Password must be at least 6 characters
        return password.length >= 6;
    }

    function validateRole(role) {
        return role !== '';
    }

    function showError(message) {
        errorText.textContent = message;
        errorMessage.style.display = 'flex';
        successMessage.style.display = 'none';
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }

    function showSuccess(message) {
        successText.textContent = message;
        successMessage.style.display = 'flex';
        errorMessage.style.display = 'none';
        
        // Auto hide after 3 seconds
        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 3000);
    }

    function hideMessages() {
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';
    }

    // ===== Real-time Validation =====
    emailInput.addEventListener('blur', function() {
        if (this.value && !validateEmail(this.value)) {
            this.classList.add('invalid');
            this.classList.remove('valid');
        } else if (this.value) {
            this.classList.add('valid');
            this.classList.remove('invalid');
        }
    });

    passwordInput.addEventListener('blur', function() {
        if (this.value && !validatePassword(this.value)) {
            this.classList.add('invalid');
            this.classList.remove('valid');
        } else if (this.value) {
            this.classList.add('valid');
            this.classList.remove('invalid');
        }
    });

    userRoleSelect.addEventListener('change', function() {
        if (validateRole(this.value)) {
            this.classList.add('valid');
            this.classList.remove('invalid');
        }
    });

    // ===== Form Submit Handler =====
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        hideMessages();

        // Get form values
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const userRole = userRoleSelect.value;

        // Validate all fields
        let isValid = true;

        if (!validateRole(userRole)) {
            userRoleSelect.classList.add('invalid');
            isValid = false;
            showError('Please select a user role');
            return;
        }

        if (!validateEmail(email)) {
            emailInput.classList.add('invalid');
            isValid = false;
            showError('Please enter a valid email or username');
            return;
        }

        if (!validatePassword(password)) {
            passwordInput.classList.add('invalid');
            isValid = false;
            showError('Password must be at least 6 characters');
            return;
        }

        if (!isValid) {
            return;
        }

        // Check if MetaMask is installed
        const hasMetaMask = typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask;
        
        // Get role-specific limitations
        let limitations = '';
        if (userRole === 'patient') {
            limitations = '• Cannot upload encrypted medical records to blockchain\n' +
                         '• Cannot grant/revoke access permissions via smart contracts\n' +
                         '• Cannot view blockchain audit logs\n' +
                         '• Cannot sign consent transactions\n' +
                         '• Limited to viewing only - no blockchain interactions';
        } else if (userRole === 'doctor') {
            limitations = '• Cannot request access to patient records via blockchain\n' +
                         '• Cannot view granted patient records from blockchain\n' +
                         '• Cannot view blockchain audit logs\n' +
                         '• Cannot sign access request transactions\n' +
                         '• Limited to viewing profile only';
        } else if (userRole === 'staff') {
            limitations = '• Cannot request access to patient records via blockchain\n' +
                         '• Cannot view granted patient records from blockchain\n' +
                         '• Cannot view blockchain audit logs\n' +
                         '• Cannot sign access request transactions\n' +
                         '• Limited to viewing profile only';
        }
        
        // Show warning if MetaMask is not installed or not used
        if (!hasMetaMask) {
            const confirmLogin = confirm(
                '⚠️ WARNING: MetaMask is not installed!\n\n' +
                'MetaMask login is REQUIRED for all blockchain-related actions.\n\n' +
                'As a ' + userRole.toUpperCase() + ', without MetaMask you will have LIMITED functionality:\n\n' +
                limitations + '\n\n' +
                'To install MetaMask:\n' +
                '1. Visit https://metamask.io\n' +
                '2. Install the browser extension\n' +
                '3. Create or import a wallet\n' +
                '4. Return and use "Login with MetaMask" button\n\n' +
                'Do you want to continue with traditional login anyway?'
            );
            
            if (!confirmLogin) {
                return;
            }
        } else {
            // MetaMask is installed but user chose traditional login
            const confirmLogin = confirm(
                '⚠️ NOTICE: You are logging in without MetaMask authentication.\n\n' +
                'MetaMask login is REQUIRED for blockchain-related actions.\n\n' +
                'As a ' + userRole.toUpperCase() + ', without MetaMask authentication you will have LIMITED functionality:\n\n' +
                limitations + '\n\n' +
                'RECOMMENDATION: Click "Cancel" and use the "Login with MetaMask" button instead for full functionality.\n\n' +
                'Are you sure you want to login without MetaMask?'
            );
            
            if (!confirmLogin) {
                return;
            }
        }

        // Show loading state
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        try {
            // Simulate API call (replace with actual authentication)
            await simulateLogin(email, password, userRole);

            // Handle remember me
            if (rememberMeCheckbox.checked) {
                localStorage.setItem('rememberMe', 'true');
                localStorage.setItem('userEmail', email);
                localStorage.setItem('userRole', userRole);
            } else {
                localStorage.removeItem('rememberMe');
                localStorage.removeItem('userEmail');
                localStorage.removeItem('userRole');
            }

            // Store user session
            sessionStorage.setItem('isLoggedIn', 'true');
            sessionStorage.setItem('userRole', userRole);
            sessionStorage.setItem('userEmail', email);
            sessionStorage.setItem('authMethod', 'traditional'); // Mark as traditional login

            // Show success message
            showSuccess('Login successful! Redirecting...');

            // Redirect based on user role
            setTimeout(() => {
                redirectToDashboard(userRole);
            }, 1500);

        } catch (error) {
            showError(error.message || 'Login failed. Please try again.');
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });

    // ===== Login Function (API + LocalStorage Fallback) =====
    async function simulateLogin(email, password, role) {
        return new Promise(async (resolve, reject) => {
            // Try API login first
            try {
                const response = await fetch('/api/auth.php?action=login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password, // Send plain password - backend will verify with password_verify()
                        role: role
                    })
                });

                const result = await response.json();

                if (result.success) {
                    console.log('✅ API login successful');
                    
                    // Store user data in session
                    sessionStorage.setItem('userName', result.data.user.name);
                    sessionStorage.setItem('userId', result.data.user.id || Date.now());
                    
                    resolve({ success: true, role: role, user: result.data.user });
                    return;
                }
            } catch (error) {
                console.warn('API login failed, trying localStorage fallback:', error);
            }

            // Fallback to localStorage (for offline/demo mode)
            setTimeout(async () => {
                // Check registered users in localStorage
                const registeredUsers = JSON.parse(localStorage.getItem('ehr_users') || '[]');
                
                // Find user by email and role
                const user = registeredUsers.find(u => 
                    u.role === role && 
                    (u.email === email || u.email.split('@')[0] === email)
                );
                
                if (user) {
                    console.log('Found registered user in localStorage:', user.email);
                    
                    // For localStorage users, password is stored in plain text (demo mode only)
                    const passwordMatch = (password === user.password);
                    
                    if (!passwordMatch) {
                        console.log('Password verification failed');
                        reject(new Error('Invalid credentials. Please check your email/password.'));
                        return;
                    }
                    
                    console.log('✅ Password verified successfully (localStorage)');
                    
                    // Store additional user data in session
                    sessionStorage.setItem('userName', user.fullName);
                    sessionStorage.setItem('userId', user.id);
                    
                    if (user.specialty) sessionStorage.setItem('userSpecialty', user.specialty);
                    if (user.department) sessionStorage.setItem('userDepartment', user.department);
                    if (user.dateOfBirth) sessionStorage.setItem('userDOB', user.dateOfBirth);
                    if (user.bloodGroup) sessionStorage.setItem('userBloodGroup', user.bloodGroup);
                    
                    resolve({ success: true, role: role, user: user });
                    return;
                }
                
                // Fallback to demo credentials for testing
                const demoCredentials = {
                    patient: { email: 'patient@test.com', password: 'patient123' },
                    doctor: { email: 'doctor@test.com', password: 'doctor123' },
                    staff: { email: 'staff@test.com', password: 'staff123' }
                };

                // Check if the selected role has demo credentials
                if (demoCredentials[role]) {
                    // Validate that email and password match the selected role
                    if ((email === demoCredentials[role].email || email === role) && 
                        password === demoCredentials[role].password) {
                        sessionStorage.setItem('userName', role.charAt(0).toUpperCase() + role.slice(1) + ' User');
                        resolve({ success: true, role: role });
                    } else {
                        reject(new Error('Invalid credentials. Please check your email/password or register first.'));
                    }
                } else {
                    reject(new Error('Invalid user role selected.'));
                }
            }, 1500);
        });
    }

    // ===== Redirect to Dashboard =====
    function redirectToDashboard(role) {
        switch(role) {
            case 'patient':
                window.location.href = 'patient-dashboard.html';
                break;
            case 'doctor':
                window.location.href = 'doctor-dashboard.html';
                break;
            case 'staff':
                window.location.href = 'staff-dashboard.html';
                break;
            default:
                window.location.href = 'dashboard.html';
        }
    }

    // ===== Load Remembered Credentials =====
    function loadRememberedCredentials() {
        if (localStorage.getItem('rememberMe') === 'true') {
            const savedEmail = localStorage.getItem('userEmail');
            const savedRole = localStorage.getItem('userRole');
            
            if (savedEmail) {
                emailInput.value = savedEmail;
            }
            if (savedRole) {
                userRoleSelect.value = savedRole;
            }
            rememberMeCheckbox.checked = true;
        }
    }

    // Load remembered credentials on page load
    loadRememberedCredentials();

    // ===== Check if already logged in =====
    function checkExistingSession() {
        if (sessionStorage.getItem('isLoggedIn') === 'true') {
            const userRole = sessionStorage.getItem('userRole');
            if (userRole) {
                // User is already logged in, redirect to dashboard
                redirectToDashboard(userRole);
            }
        }
    }

    // Check for existing session only if coming from a logged-in state
    // Don't auto-login if user explicitly went to login page
    const fromLogout = sessionStorage.getItem('fromLogout');
    if (fromLogout) {
        sessionStorage.removeItem('fromLogout');
    } else {
        checkExistingSession();
    }

    // ===== Forgot Password Handler =====
    const forgotPasswordLink = document.querySelector('.forgot-password');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'forgot-password.html';
        });
    }

    // ===== Input Clear on Focus =====
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.classList.remove('invalid', 'valid');
        });
    });

    // ===== Keyboard Shortcuts =====
    document.addEventListener('keydown', function(e) {
        // Alt + M for MetaMask login
        if (e.altKey && e.key === 'm') {
            e.preventDefault();
            document.getElementById('metamaskLogin').click();
        }
    });

    console.log('Login system initialized');
    console.log('Demo credentials:');
    console.log('Patient: patient@test.com / patient123');
    console.log('Doctor: doctor@test.com / doctor123');
    console.log('Staff: staff@test.com / staff123');
});
