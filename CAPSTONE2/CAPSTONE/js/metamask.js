// ===== MetaMask Integration =====
document.addEventListener('DOMContentLoaded', function() {
    const metamaskLoginBtn = document.getElementById('metamaskLogin');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const successMessage = document.getElementById('successMessage');
    const successText = document.getElementById('successText');
    const userRoleSelect = document.getElementById('userRole');

    // ===== Auto-initialize configuration =====
    if (window.Config) {
        window.Config.initializeConfig().then(() => {
            console.log('✅ Configuration loaded automatically');
        });
    }

    // ===== Check if MetaMask is installed =====
    function isMetaMaskInstalled() {
        return typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask;
    }

    // ===== Show Error Message =====
    function showError(message) {
        errorText.textContent = message;
        errorMessage.style.display = 'flex';
        successMessage.style.display = 'none';
        
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }

    // ===== Show Success Message =====
    function showSuccess(message) {
        successText.textContent = message;
        successMessage.style.display = 'flex';
        errorMessage.style.display = 'none';
        
        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 3000);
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

    // ===== Connect to MetaMask =====
    async function connectMetaMask() {
        if (!isMetaMaskInstalled()) {
            showError('MetaMask is not installed. Please install MetaMask extension to continue.');
            
            // Redirect to MetaMask installation page after 2 seconds
            setTimeout(() => {
                window.open('https://metamask.io/download/', '_blank');
            }, 2000);
            return;
        }

        // Check if user role is selected
        const userRole = userRoleSelect.value;
        if (!userRole) {
            showError('Please select your user role before logging in with MetaMask.');
            userRoleSelect.focus();
            userRoleSelect.classList.add('invalid');
            return;
        }

        try {
            // Show loading state
            metamaskLoginBtn.classList.add('loading');
            metamaskLoginBtn.disabled = true;
            const originalBtnText = metamaskLoginBtn.innerHTML;

            // Request account access
            const accounts = await window.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });

            if (accounts.length === 0) {
                throw new Error('No accounts found. Please unlock MetaMask.');
            }

            const account = accounts[0];
            console.log('Connected account:', account);

            // Get the network/chain ID
            const chainId = await window.ethereum.request({ 
                method: 'eth_chainId' 
            });
            console.log('Connected to chain:', chainId);

            // Check if connected to the correct network (Ethereum Mainnet or Sepolia Testnet)
            const supportedChains = {
                '0x1': 'Ethereum Mainnet',
                '0xaa36a7': 'Sepolia Testnet',
                '0x5': 'Goerli Testnet',
                '0x539': 'Local Network'
            };

            if (!supportedChains[chainId]) {
                showError(`Please connect to a supported network. Current: ${chainId}`);
                metamaskLoginBtn.classList.remove('loading');
                metamaskLoginBtn.disabled = false;
                metamaskLoginBtn.innerHTML = originalBtnText;
                return;
            }

            // Create authentication message
            const timestamp = Date.now();
            const message = `Sign this message to authenticate with EHR Blockchain System.\n\nRole: ${userRole}\nAccount: ${account}\nTimestamp: ${timestamp}`;
            
            // Request signature for authentication
            const signature = await window.ethereum.request({
                method: 'personal_sign',
                params: [message, account]
            });

            console.log('Signature:', signature);

            // Simulate backend verification (replace with actual API call)
            await verifyMetaMaskSignature(account, signature, userRole, timestamp);

            // Store session data
            sessionStorage.setItem('isLoggedIn', 'true');
            sessionStorage.setItem('userRole', userRole);
            sessionStorage.setItem('walletAddress', account);
            sessionStorage.setItem('authMethod', 'metamask');
            sessionStorage.setItem('chainId', chainId);
            sessionStorage.setItem('loginTimestamp', timestamp);

            // Show success message
            showSuccess('MetaMask authentication successful! Redirecting...');

            // Redirect to appropriate dashboard
            setTimeout(() => {
                redirectToDashboard(userRole);
            }, 1500);

        } catch (error) {
            console.error('MetaMask connection error:', error);
            
            // Handle specific error cases
            if (error.code === 4001) {
                showError('MetaMask connection rejected. Please approve the connection request.');
            } else if (error.code === -32002) {
                showError('MetaMask connection request already pending. Please check MetaMask.');
            } else {
                showError(error.message || 'Failed to connect to MetaMask. Please try again.');
            }

            // Reset button state
            metamaskLoginBtn.classList.remove('loading');
            metamaskLoginBtn.disabled = false;
        }
    }

    // ===== Verify MetaMask Signature (Replace with actual backend API) =====
    async function verifyMetaMaskSignature(account, signature, role, timestamp) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate backend verification
                // In production, send account, signature, role, and timestamp to backend
                // Backend should verify the signature and create a session
                
                console.log('Verifying signature...');
                console.log('Account:', account);
                console.log('Role:', role);
                console.log('Timestamp:', timestamp);
                
                // For demo purposes, always resolve
                resolve({ success: true, verified: true });
            }, 1000);
        });
    }

    // ===== MetaMask Login Button Click Handler =====
    if (metamaskLoginBtn) {
        metamaskLoginBtn.addEventListener('click', connectMetaMask);
    }

    // ===== Listen for MetaMask Account Changes =====
    if (isMetaMaskInstalled()) {
        window.ethereum.on('accountsChanged', function(accounts) {
            console.log('Account changed:', accounts[0]);
            
            // If user is logged in and account changes, log them out
            if (sessionStorage.getItem('isLoggedIn') === 'true' && 
                sessionStorage.getItem('authMethod') === 'metamask') {
                
                showError('MetaMask account changed. Please log in again.');
                
                // Clear session
                sessionStorage.clear();
                
                // Reload page after 2 seconds
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        });

        // ===== Listen for Network Changes =====
        window.ethereum.on('chainChanged', function(chainId) {
            console.log('Network changed:', chainId);
            
            // If user is logged in and network changes, log them out
            if (sessionStorage.getItem('isLoggedIn') === 'true' && 
                sessionStorage.getItem('authMethod') === 'metamask') {
                
                showError('Network changed. Please log in again.');
                
                // Clear session
                sessionStorage.clear();
                
                // Reload page after 2 seconds
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        });

        // Update button text if MetaMask is installed
        if (metamaskLoginBtn) {
            console.log('MetaMask detected and ready');
        }
    } else {
        // Update button to show installation prompt
        if (metamaskLoginBtn) {
            console.log('MetaMask not detected');
        }
    }

    // ===== Auto-connect if previously connected =====
    async function autoConnectMetaMask() {
        if (isMetaMaskInstalled() && sessionStorage.getItem('authMethod') === 'metamask') {
            try {
                const accounts = await window.ethereum.request({ 
                    method: 'eth_accounts' 
                });
                
                if (accounts.length > 0) {
                    console.log('Auto-connecting to MetaMask...');
                    const savedRole = sessionStorage.getItem('userRole');
                    if (savedRole) {
                        userRoleSelect.value = savedRole;
                    }
                }
            } catch (error) {
                console.error('Auto-connect failed:', error);
            }
        }
    }

    // Try auto-connect on page load
    autoConnectMetaMask();

    console.log('MetaMask integration initialized');
});

// ===== Blockchain Integration =====
let blockchainService = null;

// Initialize blockchain service when MetaMask connects
async function initializeBlockchainService() {
    if (!blockchainService && window.BlockchainService) {
        blockchainService = new window.BlockchainService();

        // Automatically get contract address from configuration
        let contractAddress = null;
        if (window.Config) {
            contractAddress = window.Config.getContractAddress();
            console.log('📄 Using contract address from config:', contractAddress);
        }

        // Fallback to placeholder if config not loaded
        if (!contractAddress || contractAddress === '0x0000000000000000000000000000000000000000') {
            console.warn('⚠️ No valid contract address found in configuration. Using placeholder.');
            contractAddress = '0x0000000000000000000000000000000000000000';
        }

        try {
            await blockchainService.initialize(contractAddress);
            console.log('✅ Blockchain service initialized with MetaMask');
            console.log('📄 Contract address:', contractAddress);
        } catch (error) {
            console.error('❌ Failed to initialize blockchain service:', error);
            if (contractAddress === '0x0000000000000000000000000000000000000000') {
                console.error('💡 Make sure to deploy your smart contract and update the configuration.');
            }
        }
    }
}

// ===== Export functions for use in other scripts =====
window.MetaMaskAuth = {
    isInstalled: function() {
        return typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask;
    },

    getAccount: async function() {
        if (this.isInstalled()) {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            return accounts[0] || null;
        }
        return null;
    },

    getChainId: async function() {
        if (this.isInstalled()) {
            return await window.ethereum.request({ method: 'eth_chainId' });
        }
        return null;
    },

    getBlockchainService: function() {
        return blockchainService;
    },

    initializeBlockchain: async function(contractAddress = null) {
        if (!blockchainService && window.BlockchainService) {
            blockchainService = new window.BlockchainService();
            await blockchainService.initialize(contractAddress);
            return blockchainService;
        }
        return blockchainService;
    }
};
