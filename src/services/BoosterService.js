import { NativeModules } from 'react-native';

const { PerformanceBoosterModule } = NativeModules;

export const BoosterService = {
    async killBackgroundApps() {
        try {
            const killedCount = await PerformanceBoosterModule.killBackgroundApps();
            return { success: true, killedCount };
        } catch (error) {
            console.warn('Failed to kill background apps:', error);
            return { success: false, killedCount: 0 };
        }
    },

    async clearRamCache() {
        try {
            const freedCount = await PerformanceBoosterModule.clearRamCache();
            return { success: true, freedCount };
        } catch (error) {
            console.warn('Failed to clear RAM:', error);
            return { success: false, freedCount: 0 };
        }
    },

    async getMemoryInfo() {
        try {
            const memInfo = await PerformanceBoosterModule.getMemoryInfo();
            return memInfo;
        } catch (error) {
            console.warn('Failed to get memory info:', error);
            return {
                totalRam: 0,
                availableRam: 0,
                usedRam: 0,
                usedPercentage: 0,
                lowMemory: false,
            };
        }
    },

    async enableHighPerformanceMode() {
        try {
            await PerformanceBoosterModule.enableHighPerformanceMode();
            return true;
        } catch (error) {
            console.warn('Failed to enable high performance mode:', error);
            return false;
        }
    },

    async disableHighPerformanceMode() {
        try {
            await PerformanceBoosterModule.disableHighPerformanceMode();
            return true;
        } catch (error) {
            console.warn('Failed to disable high performance mode:', error);
            return false;
        }
    },

    async getRunningAppsCount() {
        try {
            const count = await PerformanceBoosterModule.getRunningAppsCount();
            return count;
        } catch (error) {
            console.warn('Failed to get running apps:', error);
            return 0;
        }
    },

    async boostForGame(packageName) {
        try {
            // Step 1: Kill background apps
            await PerformanceBoosterModule.killBackgroundApps();
            // Step 2: Clear RAM
            await PerformanceBoosterModule.clearRamCache();
            // Step 3: Enable high performance mode
            await PerformanceBoosterModule.enableHighPerformanceMode();

            return { success: true, message: 'Game boost applied!' };
        } catch (error) {
            console.warn('Boost failed:', error);
            return { success: false, message: 'Boost partially applied' };
        }
    },
};

export default BoosterService;
