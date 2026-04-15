import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Alert,
    FlatList,
} from 'react-native';
import Colors from '../theme/colors';
import ToggleSwitch from '../components/ToggleSwitch';
import Header from '../components/Header';
import useNetworkPing from '../hooks/useNetworkPing';
import useGameProfiles from '../hooks/useGameProfiles';
import BoosterService from '../services/BoosterService';
import { NativeModules } from 'react-native';

const { OverlayModule } = NativeModules;

const SettingsScreen = () => {
    const [gamingMode, setGamingMode] = useState(false);
    const [overlayEnabled, setOverlayEnabled] = useState(false);
    const [overlayPermission, setOverlayPermission] = useState(false);
    const { ping, status, statusColor } = useNetworkPing(3000);
    const { profiles, deleteProfile } = useGameProfiles();

    useEffect(() => {
        checkOverlayPermission();
    }, []);

    const checkOverlayPermission = async () => {
        try {
            const hasPermission = await OverlayModule.checkOverlayPermission();
            setOverlayPermission(hasPermission);
        } catch (error) {
            console.warn('Failed to check overlay permission:', error);
        }
    };

    const handleGamingModeToggle = async value => {
        setGamingMode(value);
        if (value) {
            await BoosterService.enableHighPerformanceMode();
            await BoosterService.killBackgroundApps();
        } else {
            await BoosterService.disableHighPerformanceMode();
        }
    };

    const handleOverlayToggle = async value => {
        try {
            if (value) {
                if (!overlayPermission) {
                    await OverlayModule.requestOverlayPermission();
                    Alert.alert(
                        'Permission Required',
                        'Please enable "Display over other apps" for GameBooster Pro, then come back and toggle the overlay again.',
                    );
                    return;
                }
                await OverlayModule.showOverlay();
                setOverlayEnabled(true);
            } else {
                await OverlayModule.hideOverlay();
                setOverlayEnabled(false);
            }
        } catch (error) {
            console.warn('Overlay error:', error);
            Alert.alert('Error', 'Failed to toggle overlay. Please grant overlay permission.');
        }
    };

    const handleDeleteProfile = packageName => {
        Alert.alert('Delete Profile', `Delete settings for this game?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: () => deleteProfile(packageName),
            },
        ]);
    };

    const profileList = Object.entries(profiles);

    const getStatusEmoji = () => {
        switch (status) {
            case 'excellent': return '🟢';
            case 'good': return '🔵';
            case 'fair': return '🟡';
            case 'poor': return '🔴';
            case 'offline': return '⭕';
            default: return '⚪';
        }
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <Header title="Settings" subtitle="Configure your gaming experience" />

            {/* Network Ping Indicator */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📡 Network Status</Text>
                <View style={styles.card}>
                    <View style={styles.pingRow}>
                        <View style={styles.pingInfo}>
                            <Text style={styles.pingEmoji}>{getStatusEmoji()}</Text>
                            <View>
                                <Text style={styles.pingLabel}>Latency</Text>
                                <Text style={[styles.pingValue, { color: statusColor }]}>
                                    {ping ? `${ping}ms` : 'Checking...'}
                                </Text>
                            </View>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                            <Text style={[styles.statusText, { color: statusColor }]}>
                                {status.toUpperCase()}
                            </Text>
                        </View>
                    </View>
                    <View style={styles.pingBar}>
                        <View
                            style={[
                                styles.pingBarFill,
                                {
                                    width: ping ? `${Math.min((ping / 300) * 100, 100)}%` : '0%',
                                    backgroundColor: statusColor,
                                },
                            ]}
                        />
                    </View>
                </View>
            </View>

            {/* Gaming Mode */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🎮 Gaming Mode</Text>
                <View style={styles.card}>
                    <ToggleSwitch
                        label="Gaming Mode"
                        description="Max brightness, keep screen on, kill background apps"
                        value={gamingMode}
                        onToggle={handleGamingModeToggle}
                    />
                    <View style={styles.divider} />
                    <ToggleSwitch
                        label="FPS Overlay"
                        description="Show floating FPS, CPU & RAM monitor"
                        value={overlayEnabled}
                        onToggle={handleOverlayToggle}
                    />
                    {!overlayPermission && (
                        <TouchableOpacity
                            style={styles.permissionBtn}
                            onPress={async () => {
                                await OverlayModule.requestOverlayPermission();
                                setTimeout(checkOverlayPermission, 2000);
                            }}>
                            <Text style={styles.permissionBtnText}>
                                Grant Overlay Permission →
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Saved Game Profiles */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>💾 Saved Profiles</Text>
                {profileList.length > 0 ? (
                    <View style={styles.card}>
                        {profileList.map(([packageName, profile], index) => (
                            <View key={packageName}>
                                <View style={styles.profileRow}>
                                    <View style={styles.profileInfo}>
                                        <Text style={styles.profileName}>{packageName}</Text>
                                        <Text style={styles.profileSettings}>
                                            {profile.resolution} • {profile.graphicsQuality} •{' '}
                                            {profile.fpsMode} FPS
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        style={styles.deleteBtn}
                                        onPress={() => handleDeleteProfile(packageName)}>
                                        <Text style={styles.deleteBtnText}>✕</Text>
                                    </TouchableOpacity>
                                </View>
                                {index < profileList.length - 1 && (
                                    <View style={styles.divider} />
                                )}
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyIcon}>📂</Text>
                        <Text style={styles.emptyText}>
                            No saved profiles yet. Configure a game and save its profile!
                        </Text>
                    </View>
                )}
            </View>

            {/* App Info */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>ℹ️ About</Text>
                <View style={styles.card}>
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>App Name</Text>
                        <Text style={styles.aboutValue}>GameBooster Pro</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>Version</Text>
                        <Text style={styles.aboutValue}>1.0.0</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>Engine</Text>
                        <Text style={styles.aboutValue}>React Native</Text>
                    </View>
                </View>
            </View>

            <View style={{ height: 100 }} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    section: {
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: 12,
    },
    card: {
        backgroundColor: Colors.card,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: 4,
    },
    pingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    pingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pingEmoji: {
        fontSize: 24,
        marginRight: 12,
    },
    pingLabel: {
        fontSize: 12,
        color: Colors.textMuted,
        fontWeight: '600',
    },
    pingValue: {
        fontSize: 20,
        fontWeight: '800',
        color: Colors.primary,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    pingBar: {
        height: 4,
        backgroundColor: Colors.surfaceLight,
        borderRadius: 2,
        overflow: 'hidden',
    },
    pingBarFill: {
        height: '100%',
        borderRadius: 2,
    },
    permissionBtn: {
        marginTop: 12,
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: Colors.warning + '20',
        borderRadius: 10,
        alignItems: 'center',
    },
    permissionBtnText: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.warning,
    },
    profileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textPrimary,
        fontFamily: 'monospace',
        marginBottom: 4,
    },
    profileSettings: {
        fontSize: 12,
        color: Colors.textMuted,
    },
    deleteBtn: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: Colors.danger + '20',
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.danger,
    },
    emptyCard: {
        backgroundColor: Colors.card,
        borderRadius: 16,
        padding: 28,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: 'center',
    },
    emptyIcon: {
        fontSize: 32,
        marginBottom: 12,
    },
    emptyText: {
        fontSize: 13,
        color: Colors.textMuted,
        textAlign: 'center',
        lineHeight: 20,
    },
    aboutRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
    },
    aboutLabel: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    aboutValue: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
});

export default SettingsScreen;
