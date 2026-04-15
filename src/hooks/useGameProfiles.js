import { useState, useEffect, useCallback } from 'react';
import ProfileService from '../services/ProfileService';

export const useGameProfiles = () => {
    const [profiles, setProfiles] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    const loadProfiles = useCallback(async () => {
        setIsLoading(true);
        const data = await ProfileService.getAllProfiles();
        setProfiles(data);
        setIsLoading(false);
    }, []);

    const getProfile = useCallback(
        async packageName => {
            return await ProfileService.getProfile(packageName);
        },
        [],
    );

    const saveProfile = useCallback(
        async (packageName, settings) => {
            const success = await ProfileService.saveProfile(packageName, settings);
            if (success) {
                await loadProfiles();
            }
            return success;
        },
        [loadProfiles],
    );

    const deleteProfile = useCallback(
        async packageName => {
            const success = await ProfileService.deleteProfile(packageName);
            if (success) {
                await loadProfiles();
            }
            return success;
        },
        [loadProfiles],
    );

    useEffect(() => {
        loadProfiles();
    }, [loadProfiles]);

    return {
        profiles,
        isLoading,
        getProfile,
        saveProfile,
        deleteProfile,
        refresh: loadProfiles,
    };
};

export default useGameProfiles;
