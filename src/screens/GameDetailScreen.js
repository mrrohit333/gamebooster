import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';
import Colors from '../theme/colors';
import DropdownSelector from '../components/DropdownSelector';
import ToggleSwitch from '../components/ToggleSwitch';
import PerformanceCard from '../components/PerformanceCard';
import ProfileService from '../services/ProfileService';
import BoosterService from '../services/BoosterService';
import GameService from '../services/GameService';
import SafService from '../services/SafService';
import useSystemInfo from '../hooks/useSystemInfo';

const GameDetailScreen = ({ route, navigation }) => {
    const { game } = route.params;
    const { cpuUsage, ramUsage } = useSystemInfo();

    const [settings, setSettings] = useState(ProfileService.getDefaultProfile());
    const [isBoosting, setIsBoosting] = useState(false);
    const [isLaunching, setIsLaunching] = useState(false);
    const [profileSaved, setProfileSaved] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        const profile = await ProfileService.getProfile(game.packageName);
        setSettings(profile);
    };

    const updateSetting = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setProfileSaved(false);
    };

    const saveProfile = async () => {
        const success = await ProfileService.saveProfile(game.packageName, settings);
        if (success) {
            setProfileSaved(true);
            setTimeout(() => setProfileSaved(false), 2000);
        }
    };

    const handleLaunchAndBoost = async () => {
        setIsBoosting(true);

        try {
            // Save profile first
            await ProfileService.saveProfile(game.packageName, settings);

            // Boost
            await BoosterService.boostForGame(game.packageName);

            // SAF / GFX Injection Logic for PUBG/BGMI variants
            const fpsValue = parseInt(settings.fpsMode, 10);
            const isPUBG = ['com.tencent.ig', 'com.pubg.krmobile', 'com.pubg.imobile', 'com.vng.pubgmobile'].includes(game.packageName);
            
            if (isPUBG && (fpsValue === 90 || fpsValue === 120)) {
                // Check if we have directory access
                const hasAccess = await SafService.hasDirectoryAccess(game.packageName);
                
                if (!hasAccess) {
                    setIsBoosting(false);
                    // Prompt user to grant access
                    Alert.alert(
                        'Unlock Extreme FPS',
                        'To unlock 90/120 FPS, GameBooster needs permission to modify the game\'s config file.\n\nPlease tap "USE THIS FOLDER" on the next screen.',
                        [
                            { text: 'Cancel', style: 'cancel' },
                            {
                                text: 'Grant Permission',
                                onPress: async () => {
                                    setIsBoosting(true);
                                    const granted = await SafService.requestDirectoryAccess(game.packageName);
                                    if (granted) {
                                        await SafService.applyFpsPatch(game.packageName, fpsValue);
                                    }
                                    finishLaunch();
                                }
                            }
                        ]
                    );
                    return; // execution stops here and waits for user interaction
                } else {
                    // Already have access, just apply patch
                    await SafService.applyFpsPatch(game.packageName, fpsValue);
                }
            }

            finishLaunch();
        } catch (error) {
            setIsBoosting(false);
            setIsLaunching(false);
            Alert.alert('Error', 'Failed to boost and launch');
        }
    };

    const finishLaunch = () => {
        setIsBoosting(false);
        setIsLaunching(true);

        // Simulate interstitial ad delay
        setTimeout(async () => {
                try {
                    if (!game.isDemo) {
                        await GameService.launchGame(game.packageName);
                    } else {
                        Alert.alert(
                            '🎮 Demo Mode',
                            `${game.appName} would launch now!\n\nThis is a demo game entry. Install the actual game to launch it.`,
                            [{ text: 'OK' }],
                        );
                    }
                } catch (error) {
                    Alert.alert('Launch Failed', 'Could not launch the game');
                }
                setIsLaunching(false);
            }, 1500);
    };

    const gameEmojis = {
        'com.tencent.ig': '🎯',
        'com.dts.freefireth': '🔥',
        'com.activision.callofduty.shooter': '🎖️',
        'com.miHoYo.GenshinImpact': '⚔️',
        'com.supercell.clashroyale': '👑',
        'com.mobile.legends': '🗡️',
        'com.roblox.client': '🧱',
        'com.mojang.minecraftpe': '⛏️',
    };

    const emoji = gameEmojis[game.packageName] || '🎮';

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Game Info Header */}
            <View style={styles.gameHeader}>
                <View style={styles.gameIconLarge}>
                    <Text style={styles.gameEmoji}>{emoji}</Text>
                </View>
                <Text style={styles.gameName}>{game.appName}</Text>
                <Text style={styles.gamePackage}>{game.packageName}</Text>
            </View>

            {/* Live Stats */}
            <View style={styles.statsRow}>
                <PerformanceCard
                    title="CPU"
                    value={Math.round(cpuUsage)}
                    unit="%"
                    icon="⚡"
                    color={Colors.cpu}
                    percentage={cpuUsage}
                />
                <PerformanceCard
                    title="RAM"
                    value={Math.round(ramUsage.percentage)}
                    unit="%"
                    icon="💾"
                    color={Colors.ram}
                    percentage={ramUsage.percentage}
                />
            </View>

            {/* Graphics Settings Panel */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>⚙️ Graphics Settings</Text>
                <View style={styles.sectionCard}>
                    <DropdownSelector
                        label="Resolution"
                        options={ProfileService.getResolutionOptions()}
                        selectedValue={settings.resolution}
                        onSelect={v => updateSetting('resolution', v)}
                    />
                    <DropdownSelector
                        label="Graphics Quality"
                        options={ProfileService.getQualityOptions()}
                        selectedValue={settings.graphicsQuality}
                        onSelect={v => updateSetting('graphicsQuality', v)}
                    />
                    <DropdownSelector
                        label="FPS Mode"
                        options={ProfileService.getFPSOptions()}
                        selectedValue={settings.fpsMode}
                        onSelect={v => updateSetting('fpsMode', v)}
                    />

                    <View style={styles.divider} />

                    <ToggleSwitch
                        label="Shadows"
                        description="Real-time shadows rendering"
                        value={settings.shadows}
                        onToggle={v => updateSetting('shadows', v)}
                    />
                    <ToggleSwitch
                        label="Anti-Aliasing"
                        description="Smooth jagged edges"
                        value={settings.antiAliasing}
                        onToggle={v => updateSetting('antiAliasing', v)}
                    />
                </View>
            </View>

            {/* Save Profile Button */}
            <View style={styles.section}>
                <TouchableOpacity
                    style={[styles.saveButton, profileSaved && styles.saveButtonSaved]}
                    onPress={saveProfile}
                    activeOpacity={0.7}>
                    <Text style={styles.saveButtonText}>
                        {profileSaved ? '✓ Profile Saved' : '💾 Save Profile'}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Launch + Boost Button */}
            <View style={styles.launchSection}>
                <TouchableOpacity
                    style={[
                        styles.launchButton,
                        (isBoosting || isLaunching) && styles.launchButtonActive,
                    ]}
                    onPress={handleLaunchAndBoost}
                    disabled={isBoosting || isLaunching}
                    activeOpacity={0.8}>
                    {isBoosting || isLaunching ? (
                        <View style={styles.launchRow}>
                            <ActivityIndicator color={Colors.textPrimary} size="small" />
                            <Text style={styles.launchText}>
                                {isBoosting ? 'Boosting...' : 'Launching...'}
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.launchRow}>
                            <Text style={styles.launchEmoji}>🚀</Text>
                            <Text style={styles.launchText}>Launch + Boost</Text>
                        </View>
                    )}
                </TouchableOpacity>
                <Text style={styles.launchHint}>
                    Clears RAM, kills background apps, then launches the game
                </Text>
            </View>

            {/* Current Settings Summary */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📋 Current Profile</Text>
                <View style={styles.summaryCard}>
                    <SummaryItem label="Resolution" value={settings.resolution} />
                    <SummaryItem label="Quality" value={settings.graphicsQuality} />
                    <SummaryItem label="FPS" value={`${settings.fpsMode} FPS`} />
                    <SummaryItem label="Shadows" value={settings.shadows ? 'ON' : 'OFF'} />
                    <SummaryItem
                        label="Anti-Aliasing"
                        value={settings.antiAliasing ? 'ON' : 'OFF'}
                    />
                </View>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
};

const SummaryItem = ({ label, value }) => (
    <View style={summaryStyles.row}>
        <Text style={summaryStyles.label}>{label}</Text>
        <Text style={summaryStyles.value}>{value}</Text>
    </View>
);

const summaryStyles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    label: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    value: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    gameHeader: {
        alignItems: 'center',
        paddingVertical: 28,
        paddingHorizontal: 20,
    },
    gameIconLarge: {
        width: 80,
        height: 80,
        borderRadius: 20,
        backgroundColor: Colors.surfaceLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
        borderWidth: 2,
        borderColor: Colors.primary + '40',
    },
    gameEmoji: {
        fontSize: 40,
    },
    gameName: {
        fontSize: 24,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: 6,
        textAlign: 'center',
    },
    gamePackage: {
        fontSize: 12,
        color: Colors.textMuted,
        fontFamily: 'monospace',
    },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        marginBottom: 20,
    },
    section: {
        paddingHorizontal: 16,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: 12,
    },
    sectionCard: {
        backgroundColor: Colors.card,
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: 8,
    },
    saveButton: {
        backgroundColor: Colors.surfaceLight,
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.primary + '40',
    },
    saveButtonSaved: {
        backgroundColor: Colors.primary + '20',
        borderColor: Colors.primary,
    },
    saveButtonText: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.primary,
    },
    launchSection: {
        paddingHorizontal: 16,
        marginVertical: 20,
    },
    launchButton: {
        backgroundColor: Colors.boost,
        borderRadius: 16,
        paddingVertical: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.boost,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 10,
    },
    launchButtonActive: {
        backgroundColor: Colors.boostDark,
    },
    launchRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    launchEmoji: {
        fontSize: 22,
        marginRight: 10,
    },
    launchText: {
        fontSize: 18,
        fontWeight: '800',
        color: Colors.textPrimary,
        letterSpacing: 0.5,
    },
    launchHint: {
        fontSize: 12,
        color: Colors.textMuted,
        textAlign: 'center',
        marginTop: 10,
    },
    summaryCard: {
        backgroundColor: Colors.card,
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: Colors.border,
    },
});

export default GameDetailScreen;
