// ===== Forgot Password JavaScript =====

document.addEventListener('DOMContentLoaded', function() {
    initializeForgotPassword();
});

let userEmail = '';
let resetToken = '';

function initializeForgotPassword() {
    const requestResetForm = document.getElementById('requestResetForm');
    const resetPasswordForm = document.getElementById('resetPasswordForm');
    const backToStep1Btn = document.getElementById('backToStep1');
    const toggleNewPasswordBtn = document.getElementById('toggleNewPassword');
    const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');

    // Request reset code form
    if (requestResetForm) {
        requestResetForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await handleRequestReset();
        });
    }

    // Reset password form
    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await handleResetPassword();
        });
    }

    // Back button
    if (backToStep1Btn) {
        backToStep1Btn.addEventListener('click', function() {
            showStep(1);
        });
    }

    // Password visibility toggles
    if (toggleNewPasswordBtn) {
        toggleNewPasswordBtn.addEventListener('click', function() {
            togglePasswordVisibility('newPassword', this);
        });
    }

    if (toggleConfirmPasswordBtn) {
        toggleConfirmPasswordBtn.addEventListener('click', function() {
            togglePasswordVisibility('confirmPassword', this);
        });
    }

    // Real-time password validation
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    if (newPasswordInput && confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            validatePasswordMatch();
        });
    }
}

// ===== Step 1: Request Reset Code =====
async function handleRequestReset() {
    const email = document.getElementById('email').value.trim();

    if (!email) {
        showNotification('Please enter your email address', 'error');
        return;
    }

    showNotification('Sending reset code...', 'info');

    try {
        // Try API first
        const response = await fetch('/api/auth.php?action=forgot_password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: email })
        });

        const result = await response.json();

        if (result.success) {
            userEmail = email;
            resetToken = result.data.resetToken;

            showNotification('✅ Reset code sent! Check your email.', 'success');

            // For DEMO: Show the code in an alert (remove in production)
            if (result.data.resetCode) {
                setTimeout(() => {
                    alert(`🔑 DEMO MODE - Your reset code is: ${result.data.resetCode}\n\n(In production, this would be sent via email)`);
                }, 500);
            }

            // Move to step 2
            setTimeout(() => {
                showStep(2);
            }, 1500);
        } else {
            throw new Error(result.message || 'Failed to send reset code');
        }
    } catch (error) {
        console.error('API request failed:', error);
        
        // Fallback to localStorage (demo mode)
        const users = JSON.parse(localStorage.getItem('ehr_users') || '[]');
        const user = users.find(u => u.email === email);

        if (user) {
            userEmail = email;
            const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
            
            // Store reset code in localStorage
            localStorage.setItem('ehr_reset_code', JSON.stringify({
                email: email,
                code: resetCode,
                expires: Date.now() + 3600000 // 1 hour
            }));

            showNotification('✅ Reset code generated (offline mode)', 'success');
            
            alert(`🔑 DEMO MODE - Your reset code is: ${resetCode}\n\n(In production, this would be sent via email)`);

            setTimeout(() => {
                showStep(2);
            }, 1500);
        } else {
            showNotification('If the email exists, a reset code has been sent', 'info');
        }
    }
}

// ===== Step 2: Reset Password =====
async function handleResetPassword() {
    const resetCode = document.getElementById('resetCode').value.trim();
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate
    if (!resetCode || resetCode.length !== 6) {
        showNotification('Please enter a valid 6-digit code', 'error');
        return;
    }

    if (newPassword.length < 8) {
        showNotification('Password must be at least 8 characters', 'error');
        return;
    }

    if (newPassword !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }

    showNotification('Resetting password...', 'info');

    try {
        // Try API first
        const response = await fetch('/api/auth.php?action=reset_password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: userEmail,
                resetCode: resetCode,
                newPassword: newPassword
            })
        });

        const result = await response.json();

        if (result.success) {
            showNotification('✅ Password reset successful!', 'success');
            
            setTimeout(() => {
                showStep(3);
            }, 1500);
        } else {
            throw new Error(result.message || 'Failed to reset password');
        }
    } catch (error) {
        console.error('API reset failed:', error);
        
        // Fallback to localStorage (demo mode)
        const storedReset = JSON.parse(localStorage.getItem('ehr_reset_code') || '{}');

        if (storedReset.email === userEmail && 
            storedReset.code === resetCode && 
            Date.now() < storedReset.expires) {
            
            // Update user password in localStorage
            const users = JSON.parse(localStorage.getItem('ehr_users') || '[]');
            const userIndex = users.findIndex(u => u.email === userEmail);

            if (userIndex !== -1) {
                users[userIndex].password = newPassword; // Plain text for demo mode
                localStorage.setItem('ehr_users', JSON.stringify(users));
                localStorage.removeItem('ehr_reset_code');

                showNotification('✅ Password reset successful (offline mode)!', 'success');
                
                setTimeout(() => {
                    showStep(3);
                }, 1500);
            } else {
                showNotification('User not found', 'error');
            }
        } else {
            showNotification('Invalid or expired reset code', 'error');
        }
    }
}

// ===== Helper Functions =====
function showStep(step) {
    const steps = document.querySelectorAll('.reset-step');
    steps.forEach(s => s.classList.remove('active'));

    if (step === 1) {
        document.getElementById('step1').classList.add('active');
    } else if (step === 2) {
        document.getElementById('step2').classList.add('active');
    } else if (step === 3) {
        document.getElementById('successStep').classList.add('active');
    }
}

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

function validatePasswordMatch() {
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const confirmPasswordInput = document.getElementById('confirmPassword');

    if (confirmPassword && newPassword !== confirmPassword) {
        confirmPasswordInput.setCustomValidity('Passwords do not match');
        confirmPasswordInput.style.borderColor = '#ef4444';
    } else {
        confirmPasswordInput.setCustomValidity('');
        confirmPasswordInput.style.borderColor = '';
    }
}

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

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
    `;

    container.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

function getNotificationColor(type) {
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#2563eb'
    };
    return colors[type] || colors.info;
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    .reset-step {
        display: none;
    }
    
    .reset-step.active {
        display: block;
        animation: fadeIn 0.3s ease;
    }
    
    .success-message {
        text-align: center;
        padding: 40px 20px;
    }
    
    .success-message i {
        font-size: 64px;
        color: #10b981;
        margin-bottom: 20px;
    }
    
    .success-message h3 {
        color: #1f2937;
        margin-bottom: 12px;
    }
    
    .success-message p {
        color: #6b7280;
        margin-bottom: 24px;
    }
    
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log('✅ Forgot Password page initialized');
