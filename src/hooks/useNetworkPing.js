import { useState, useEffect, useRef } from 'react';

export const useNetworkPing = (pingInterval = 5000) => {
    const [ping, setPing] = useState(null);
    const [status, setStatus] = useState('checking');
    const intervalRef = useRef(null);

    const measurePing = async () => {
        try {
            const startTime = Date.now();
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            await fetch('https://www.google.com/generate_204', {
                method: 'HEAD',
                signal: controller.signal,
            });

            clearTimeout(timeoutId);
            const endTime = Date.now();
            const latency = endTime - startTime;

            setPing(latency);

            if (latency < 50) {
                setStatus('excellent');
            } else if (latency < 100) {
                setStatus('good');
            } else if (latency < 200) {
                setStatus('fair');
            } else {
                setStatus('poor');
            }
        } catch (error) {
            setPing(null);
            setStatus('offline');
        }
    };

    useEffect(() => {
        measurePing();
        intervalRef.current = setInterval(measurePing, pingInterval);
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [pingInterval]);

    const getStatusColor = () => {
        switch (status) {
            case 'excellent':
                return '#00FF87';
            case 'good':
                return '#00BFFF';
            case 'fair':
                return '#FFD700';
            case 'poor':
                return '#FF4444';
            case 'offline':
                return '#FF4444';
            default:
                return '#94A3B8';
        }
    };

    return {
        ping,
        status,
        statusColor: getStatusColor(),
        refresh: measurePing,
    };
};

export default useNetworkPing;
