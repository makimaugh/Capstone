// ===== Dashboard Common Functions =====
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    checkAuthentication();
    
    // Initialize sidebar navigation
    initializeSidebarNavigation();
    
    // Initialize mobile menu
    initializeMobileMenu();
    
    // Initialize logout
    initializeLogout();
    
    // Load user info
    loadUserInfo();
    
    // Check MetaMask connection
    checkMetaMaskConnection();
});

// ===== Authentication Check =====
function checkAuthentication() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const userRole = sessionStorage.getItem('userRole');
    
    if (!isLoggedIn || !userRole) {
        // Redirect to login if not authenticated
        window.location.href = 'index.html';
        return;
    }
    
    // Check if user is on correct dashboard
    const currentPage = window.location.pathname.split('/').pop();
    const expectedPage = `${userRole}-dashboard.html`;
    
    if (currentPage !== expectedPage && currentPage !== 'dashboard.html') {
        // Redirect to correct dashboard
        window.location.href = expectedPage;
    }
}

// ===== Sidebar Navigation =====
function initializeSidebarNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('pageTitle');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const sectionId = this.getAttribute('data-section');
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding section
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `${sectionId}-section`) {
                    section.classList.add('active');
                }
            });
            
            // Update page title
            const title = this.querySelector('span').textContent;
            if (pageTitle) {
                pageTitle.textContent = title;
            }
            
            // Close mobile menu if open
            const sidebar = document.getElementById('sidebar');
            if (sidebar && window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
            }
        });
    });
    
    // Handle view-all links
    const viewAllLinks = document.querySelectorAll('.view-all[data-section]');
    viewAllLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            const targetNav = document.querySelector(`.nav-item[data-section="${sectionId}"]`);
            if (targetNav) {
                targetNav.click();
            }
        });
    });
}

// ===== Mobile Menu =====
function initializeMobileMenu() {
    const mobileToggle = document.getElementById('mobileToggle');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (mobileToggle && sidebar) {
        mobileToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
        
        // Close sidebar when clicking outside
        if (mainContent) {
            mainContent.addEventListener('click', function() {
                if (window.innerWidth <= 1024 && sidebar.classList.contains('active')) {
                    sidebar.classList.remove('active');
                }
            });
        }
    }
}

// ===== Logout =====
function initializeLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (confirm('Are you sure you want to logout?')) {
                // Clear session
                sessionStorage.clear();
                localStorage.removeItem('rememberMe');
                
                // Redirect to login
                window.location.href = 'index.html';
            }
        });
    }
}

// ===== Load User Info =====
function loadUserInfo() {
    const userRole = sessionStorage.getItem('userRole');
    const userEmail = sessionStorage.getItem('userEmail');
    const userName = document.getElementById('userName');
    
    if (userName && userRole) {
        // Capitalize first letter
        const roleCapitalized = userRole.charAt(0).toUpperCase() + userRole.slice(1);
        userName.textContent = `${roleCapitalized} User`;
    }
}

// ===== Check MetaMask Connection =====
async function checkMetaMaskConnection() {
    const walletInfo = document.getElementById('walletInfo');
    const walletAddress = document.getElementById('walletAddress');
    
    if (!walletInfo || !walletAddress) return;
    
    // Check if logged in with MetaMask
    const authMethod = sessionStorage.getItem('authMethod');
    const storedAddress = sessionStorage.getItem('walletAddress');
    
    if (authMethod === 'metamask' && storedAddress) {
        const shortAddress = `${storedAddress.substring(0, 6)}...${storedAddress.substring(38)}`;
        walletAddress.textContent = shortAddress;
        walletInfo.style.cursor = 'pointer';
        
        // Add click to copy
        walletInfo.addEventListener('click', function() {
            navigator.clipboard.writeText(storedAddress);
            showNotification('Wallet address copied to clipboard', 'success');
        });
    } else {
        walletAddress.textContent = 'Not Connected';
    }
}

// ===== Notification System =====
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${getNotificationIcon(type)}"></i>
        <span>${message}</span>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles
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
    
    document.body.appendChild(notification);
    
    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 4px;
        margin-left: auto;
    `;
    
    closeBtn.addEventListener('click', function() {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || icons.info;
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

// ===== Format Date =====
function formatDate(date) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
}

// ===== Format Time =====
function formatTime(date) {
    const options = { hour: '2-digit', minute: '2-digit' };
    return new Date(date).toLocaleTimeString('en-US', options);
}

// ===== Format DateTime =====
function formatDateTime(date) {
    return `${formatDate(date)} at ${formatTime(date)}`;
}

// ===== Time Ago =====
function timeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return 'Just now';
}

// ===== Generate Transaction Hash =====
function generateTxHash() {
    return '0x' + Array.from({length: 64}, () => 
        Math.floor(Math.random() * 16).toString(16)
    ).join('');
}

// ===== Shorten Address =====
function shortenAddress(address) {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(38)}`;
}

// ===== Export functions for use in other scripts =====
window.DashboardCommon = {
    showNotification,
    formatDate,
    formatTime,
    formatDateTime,
    timeAgo,
    generateTxHash,
    shortenAddress
};
