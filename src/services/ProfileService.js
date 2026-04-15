import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILES_KEY = '@gamebooster_profiles';

const DEFAULT_PROFILE = {
    resolution: '1080p',
    graphicsQuality: 'Balanced',
    fpsMode: '60',
    shadows: true,
    antiAliasing: true,
};

export const ProfileService = {
    async getAllProfiles() {
        try {
            const data = await AsyncStorage.getItem(PROFILES_KEY);
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.warn('Failed to load profiles:', error);
            return {};
        }
    },

    async getProfile(packageName) {
        try {
            const profiles = await this.getAllProfiles();
            return profiles[packageName] || { ...DEFAULT_PROFILE };
        } catch (error) {
            console.warn('Failed to load profile:', error);
            return { ...DEFAULT_PROFILE };
        }
    },

    async saveProfile(packageName, settings) {
        try {
            const profiles = await this.getAllProfiles();
            profiles[packageName] = {
                ...settings,
                updatedAt: new Date().toISOString(),
            };
            await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
            return true;
        } catch (error) {
            console.warn('Failed to save profile:', error);
            return false;
        }
    },

    async deleteProfile(packageName) {
        try {
            const profiles = await this.getAllProfiles();
            delete profiles[packageName];
            await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
            return true;
        } catch (error) {
            console.warn('Failed to delete profile:', error);
            return false;
        }
    },

    getDefaultProfile() {
        return { ...DEFAULT_PROFILE };
    },

    getResolutionOptions() {
        return ['720p', '1080p', '1440p'];
    },

    getQualityOptions() {
        return ['Smooth', 'Balanced', 'HD', 'HDR'];
    },

    getFPSOptions() {
        return ['30', '60', '90', '120'];
    },
};

export default ProfileService;
