/**
 * Configuration Module
 * Manages environment-specific settings and contract addresses
 */

// Configuration object
const CONFIG = {
    // Blockchain Configuration
    blockchain: {
        // Default contract addresses for different networks
        contracts: {
            // Testnet (pinata)
            pinata: '0x0000000000000000000000000000000000000000',
            // Mainnet
            mainnet: '0x0000000000000000000000000000000000000000',
            // Local development
            localhost: '127.0.0.1'
        },
        // Current network (will be auto-detected)
        currentNetwork: null,
        // Default network
        defaultNetwork: 'pinata'
    },

    // IPFS Configuration
    ipfs: {
        projectId: null, // Set via environment or config file
        projectSecret: null, // Set via environment or config file
        gateway: 'https://gateway.pinata.cloud/ipfs/',
        api: 'https://api.pinata.cloud/pinning/pinFileToIPFS'
    },

    // Application Settings
    app: {
        debug: false,
        version: '1.0.0'
    }
};

/**
 * Load configuration from external file
 * This allows deployment-specific configuration without code changes
 */
async function loadExternalConfig() {
    try {
        // Try to load config from blockchain-deploy/deployed-address.json
        const response = await fetch('./blockchain-deploy/deployed-address.json');
        if (response.ok) {
            const deployedConfig = await response.json();
            console.log('📄 Loaded deployed contract configuration:', deployedConfig);

            // Update contract address based on network
            if (deployedConfig.contractAddress && deployedConfig.network) {
                CONFIG.blockchain.contracts[deployedConfig.network] = deployedConfig.contractAddress;
                CONFIG.blockchain.currentNetwork = deployedConfig.network;
                console.log(`✅ Updated ${deployedConfig.network} contract address: ${deployedConfig.contractAddress}`);
            }
        }
    } catch (error) {
        console.log('ℹ️ No external config found, using defaults');
    }

    // Try to load IPFS credentials from environment or local config
    try {
        const ipfsConfigResponse = await fetch('./config/ipfs-config.json');
        if (ipfsConfigResponse.ok) {
            const ipfsConfig = await ipfsConfigResponse.json();
            CONFIG.ipfs.projectId = ipfsConfig.projectId;
            CONFIG.ipfs.projectSecret = ipfsConfig.projectSecret;
            console.log('✅ Loaded IPFS configuration');
        }
    } catch (error) {
        console.log('ℹ️ No IPFS config found, IPFS features will be limited');
    }
}

/**
 * Get contract address for current network
 */
function getContractAddress(network = null) {
    const targetNetwork = network || CONFIG.blockchain.currentNetwork || CONFIG.blockchain.defaultNetwork;
    return CONFIG.blockchain.contracts[targetNetwork] || CONFIG.blockchain.contracts[CONFIG.blockchain.defaultNetwork];
}

/**
 * Set contract address for a specific network
 */
function setContractAddress(network, address) {
    CONFIG.blockchain.contracts[network] = address;
    console.log(`📝 Updated contract address for ${network}: ${address}`);
}

/**
 * Get current network
 */
function getCurrentNetwork() {
    return CONFIG.blockchain.currentNetwork;
}

/**
 * Set current network
 */
function setCurrentNetwork(network) {
    CONFIG.blockchain.currentNetwork = network;
    console.log(`🌐 Switched to network: ${network}`);
}

/**
 * Get IPFS configuration
 */
function getIPFSConfig() {
    return CONFIG.ipfs;
}

/**
 * Check if configuration is complete
 */
function isConfigComplete() {
    const contractAddress = getContractAddress();
    const hasValidContract = contractAddress && contractAddress !== '0x0000000000000000000000000000000000000000';

    return {
        blockchain: hasValidContract,
        ipfs: !!(CONFIG.ipfs.projectId && CONFIG.ipfs.projectSecret),
        complete: hasValidContract
    };
}

/**
 * Initialize configuration
 */
async function initializeConfig() {
    console.log('⚙️ Initializing configuration...');
    await loadExternalConfig();

    const status = isConfigComplete();
    console.log('📊 Configuration status:', status);

    if (!status.blockchain) {
        console.warn('⚠️ No valid contract address configured. Blockchain features will not work.');
        console.warn('💡 Deploy your smart contract and update the configuration.');
    }

    if (!status.ipfs) {
        console.warn('⚠️ IPFS credentials not configured. File upload features will be limited.');
    }

    return status;
}

// Auto-initialize when DOM is ready
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        initializeConfig();
    });
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CONFIG,
        getContractAddress,
        setContractAddress,
        getCurrentNetwork,
        setCurrentNetwork,
        getIPFSConfig,
        isConfigComplete,
        initializeConfig
    };
}

// Make functions globally available
window.Config = {
    getContractAddress,
    setContractAddress,
    getCurrentNetwork,
    setCurrentNetwork,
    getIPFSConfig,
    isConfigComplete,
    initializeConfig
};

console.log('⚙️ Configuration module loaded');
