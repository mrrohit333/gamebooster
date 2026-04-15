import { NativeModules } from 'react-native';

const { GameDetectorModule } = NativeModules;

export const GameService = {
    async getInstalledGames() {
        try {
            const games = await GameDetectorModule.getInstalledGames();
            return games || [];
        } catch (error) {
            console.warn('Failed to detect games:', error);
            return [];
        }
    },

    async launchGame(packageName) {
        try {
            const result = await GameDetectorModule.launchGame(packageName);
            return result;
        } catch (error) {
            console.warn('Failed to launch game:', error);
            throw error;
        }
    },

    async getAllInstalledApps() {
        try {
            const apps = await GameDetectorModule.getAllInstalledApps();
            return apps || [];
        } catch (error) {
            console.warn('Failed to get apps:', error);
            return [];
        }
    },

    // Demo games for testing when no games are installed
    getDemoGames() {
        return [
            {
                packageName: 'com.tencent.ig',
                appName: 'PUBG Mobile',
                icon: '',
                isDemo: true,
            },
            {
                packageName: 'com.dts.freefireth',
                appName: 'Free Fire',
                icon: '',
                isDemo: true,
            },
            {
                packageName: 'com.activision.callofduty.shooter',
                appName: 'Call of Duty: Mobile',
                icon: '',
                isDemo: true,
            },
            {
                packageName: 'com.miHoYo.GenshinImpact',
                appName: 'Genshin Impact',
                icon: '',
                isDemo: true,
            },
            {
                packageName: 'com.supercell.clashroyale',
                appName: 'Clash Royale',
                icon: '',
                isDemo: true,
            },
            {
                packageName: 'com.mobile.legends',
                appName: 'Mobile Legends',
                icon: '',
                isDemo: true,
            },
            {
                packageName: 'com.roblox.client',
                appName: 'Roblox',
                icon: '',
                isDemo: true,
            },
            {
                packageName: 'com.mojang.minecraftpe',
                appName: 'Minecraft',
                icon: '',
                isDemo: true,
            },
        ];
    },
};

export default GameService;
