import { useState, useEffect, useRef } from 'react';
import { NativeModules } from 'react-native';

const { SystemInfoModule } = NativeModules;

export const useSystemInfo = (pollInterval = 2000) => {
    const [cpuUsage, setCpuUsage] = useState(0);
    const [ramUsage, setRamUsage] = useState({
        total: 0,
        available: 0,
        used: 0,
        percentage: 0,
    });
    const [batteryInfo, setBatteryInfo] = useState({
        level: 0,
        isCharging: false,
        temperature: 0,
    });
    const [deviceInfo, setDeviceInfo] = useState(null);
    const [performanceScore, setPerformanceScore] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const intervalRef = useRef(null);

    const fetchStats = async () => {
        try {
            const [cpu, ram, battery] = await Promise.all([
                SystemInfoModule.getCpuUsage(),
                SystemInfoModule.getRamUsage(),
                SystemInfoModule.getBatteryLevel(),
            ]);
            setCpuUsage(cpu);
            setRamUsage(ram);
            setBatteryInfo(battery);
        } catch (error) {
            console.warn('Failed to fetch system info:', error);
        }
    };

    const fetchDeviceInfo = async () => {
        try {
            const [device, score] = await Promise.all([
                SystemInfoModule.getDeviceInfo(),
                SystemInfoModule.getPerformanceScore(),
            ]);
            setDeviceInfo(device);
            setPerformanceScore(score);
        } catch (error) {
            console.warn('Failed to fetch device info:', error);
        }
    };

    useEffect(() => {
        const init = async () => {
            await fetchDeviceInfo();
            await fetchStats();
            setIsLoading(false);
        };
        init();

        intervalRef.current = setInterval(fetchStats, pollInterval);
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [pollInterval]);

    return {
        cpuUsage,
        ramUsage,
        batteryInfo,
        deviceInfo,
        performanceScore,
        isLoading,
        refresh: fetchStats,
    };
};

export default useSystemInfo;
