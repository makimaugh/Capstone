/**
 * Real-Time Data Synchronization
 * Syncs data between different browser tabs/windows using localStorage events
 */

class RealtimeSync {
    constructor() {
        this.listeners = new Map();
        this.init();
    }

    init() {
        // Listen for storage changes from other tabs
        window.addEventListener('storage', (e) => {
            if (e.key && this.listeners.has(e.key)) {
                const callbacks = this.listeners.get(e.key);
                callbacks.forEach(callback => {
                    try {
                        const newValue = e.newValue ? JSON.parse(e.newValue) : null;
                        callback(newValue, e.oldValue);
                    } catch (error) {
                        console.error('Error in storage listener:', error);
                    }
                });
            }
        });

        console.log('✅ Real-time sync initialized');
    }

    /**
     * Watch for changes to a specific localStorage key
     * @param {string} key - The localStorage key to watch
     * @param {Function} callback - Function to call when data changes
     */
    watch(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, []);
        }
        this.listeners.get(key).push(callback);
    }

    /**
     * Trigger a sync event (for same-tab updates)
     * @param {string} key - The localStorage key that was updated
     */
    trigger(key) {
        const data = localStorage.getItem(key);
        if (data && this.listeners.has(key)) {
            const callbacks = this.listeners.get(key);
            callbacks.forEach(callback => {
                try {
                    callback(JSON.parse(data), null);
                } catch (error) {
                    console.error('Error triggering sync:', error);
                }
            });
        }
    }

    /**
     * Save data and notify all tabs
     * @param {string} key - The localStorage key
     * @param {any} data - The data to save
     */
    save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
        // Trigger event for current tab
        this.trigger(key);
        console.log(`📡 Data synced: ${key}`);
    }
}

// Create global instance
const realtimeSync = new RealtimeSync();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RealtimeSync, realtimeSync };
}

console.log('📡 Real-time Sync Service loaded');
