import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import Colors from '../theme/colors';
import GameCard from '../components/GameCard';
import PerformanceCard from '../components/PerformanceCard';
import BannerAdComponent from '../components/BannerAdComponent';
import Header from '../components/Header';
import GameService from '../services/GameService';
import BoosterService from '../services/BoosterService';
import useSystemInfo from '../hooks/useSystemInfo';
import useNetworkPing from '../hooks/useNetworkPing';

const HomeScreen = ({ navigation }) => {
    const [games, setGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isBoosting, setIsBoosting] = useState(false);
    const [boostResult, setBoostResult] = useState(null);
    const { cpuUsage, ramUsage, batteryInfo } = useSystemInfo();
    const { ping, statusColor } = useNetworkPing();

    const loadGames = useCallback(async () => {
        try {
            let detectedGames = await GameService.getInstalledGames();
            if (detectedGames.length === 0) {
                detectedGames = GameService.getDemoGames();
            }
            setGames(detectedGames);
        } catch (error) {
            setGames(GameService.getDemoGames());
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadGames();
    }, [loadGames]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadGames();
        setRefreshing(false);
    }, [loadGames]);

    const handleQuickBoost = async () => {
        setIsBoosting(true);
        setBoostResult(null);
        try {
            const ramResult = await BoosterService.clearRamCache();
            const killResult = await BoosterService.killBackgroundApps();
            setBoostResult({
                success: true,
                message: `Freed RAM • ${killResult.killedCount + ramResult.freedCount} processes optimized`,
            });
        } catch (error) {
            setBoostResult({
                success: false,
                message: 'Boost partially applied',
            });
        }
        setIsBoosting(false);
        setTimeout(() => setBoostResult(null), 3000);
    };

    const renderHeader = () => (
        <View>
            <Header title="GameBooster" subtitle="GFX Tool & Performance Optimizer" />

            {/* Quick Stats */}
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
                <PerformanceCard
                    title="PING"
                    value={ping || '--'}
                    unit="ms"
                    icon="📡"
                    color={statusColor}
                />
            </View>

            {/* Quick Boost Button */}
            <View style={styles.boostSection}>
                <TouchableOpacity
                    style={[styles.boostButton, isBoosting && styles.boostButtonActive]}
                    onPress={handleQuickBoost}
                    disabled={isBoosting}
                    activeOpacity={0.8}>
                    {isBoosting ? (
                        <ActivityIndicator color={Colors.background} size="small" />
                    ) : (
                        <Text style={styles.boostIcon}>🚀</Text>
                    )}
                    <Text style={styles.boostText}>
                        {isBoosting ? 'Optimizing...' : 'Quick Boost'}
                    </Text>
                </TouchableOpacity>

                {boostResult && (
                    <View
                        style={[
                            styles.boostResultBadge,
                            {
                                backgroundColor: boostResult.success
                                    ? Colors.primary + '20'
                                    : Colors.danger + '20',
                            },
                        ]}>
                        <Text
                            style={[
                                styles.boostResultText,
                                { color: boostResult.success ? Colors.primary : Colors.danger },
                            ]}>
                            {boostResult.success ? '✓ ' : '⚠ '}
                            {boostResult.message}
                        </Text>
                    </View>
                )}
            </View>

            {/* Battery & Performance Bar */}
            <View style={styles.infoBar}>
                <View style={styles.infoItem}>
                    <Text style={styles.infoIcon}>🔋</Text>
                    <Text style={styles.infoLabel}>Battery</Text>
                    <Text style={[styles.infoValue, { color: batteryInfo.level > 20 ? Colors.primary : Colors.danger }]}>
                        {batteryInfo.level}%
                    </Text>
                </View>
                <View style={styles.infoDivider} />
                <View style={styles.infoItem}>
                    <Text style={styles.infoIcon}>{batteryInfo.isCharging ? '⚡' : '🌡️'}</Text>
                    <Text style={styles.infoLabel}>{batteryInfo.isCharging ? 'Charging' : 'Temp'}</Text>
                    <Text style={styles.infoValue}>
                        {batteryInfo.isCharging ? 'Yes' : `${batteryInfo.temperature}°C`}
                    </Text>
                </View>
                <View style={styles.infoDivider} />
                <View style={styles.infoItem}>
                    <Text style={styles.infoIcon}>🎮</Text>
                    <Text style={styles.infoLabel}>Games</Text>
                    <Text style={[styles.infoValue, { color: Colors.primary }]}>
                        {games.length}
                    </Text>
                </View>
            </View>

            {/* Banner Ad */}
            <BannerAdComponent />

            {/* Games Section Header */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🎮 Detected Games</Text>
                <TouchableOpacity onPress={onRefresh}>
                    <Text style={styles.refreshBtn}>Refresh</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (isLoading) {
        return (
            <View style={[styles.container, styles.center]}>
                <StatusBar backgroundColor={Colors.background} barStyle="light-content" />
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.loadingText}>Scanning for games...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={Colors.background} barStyle="light-content" />
            <FlatList
                data={games}
                keyExtractor={item => item.packageName}
                ListHeaderComponent={renderHeader}
                renderItem={({ item, index }) => (
                    <View style={styles.gameCardContainer}>
                        <GameCard
                            game={item}
                            index={index}
                            onPress={() => navigation.navigate('GameDetail', { game: item })}
                        />
                    </View>
                )}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={Colors.primary}
                        colors={[Colors.primary]}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>🎮</Text>
                        <Text style={styles.emptyTitle}>No Games Found</Text>
                        <Text style={styles.emptyText}>
                            Install your favorite games and they'll appear here
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    center: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    listContent: {
        paddingBottom: 100,
    },
    gameCardContainer: {
        paddingHorizontal: 16,
    },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        marginTop: 8,
        marginBottom: 16,
    },
    boostSection: {
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    boostButton: {
        backgroundColor: Colors.primary,
        borderRadius: 14,
        paddingVertical: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    boostButtonActive: {
        backgroundColor: Colors.primaryDark,
    },
    boostIcon: {
        fontSize: 20,
        marginRight: 10,
    },
    boostText: {
        fontSize: 17,
        fontWeight: '800',
        color: Colors.background,
        letterSpacing: 0.5,
    },
    boostResultBadge: {
        marginTop: 10,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 10,
        alignItems: 'center',
    },
    boostResultText: {
        fontSize: 13,
        fontWeight: '600',
    },
    infoBar: {
        flexDirection: 'row',
        backgroundColor: Colors.card,
        marginHorizontal: 16,
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 8,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    infoItem: {
        flex: 1,
        alignItems: 'center',
    },
    infoIcon: {
        fontSize: 18,
        marginBottom: 4,
    },
    infoLabel: {
        fontSize: 11,
        color: Colors.textMuted,
        fontWeight: '600',
        marginBottom: 4,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    infoDivider: {
        width: 1,
        backgroundColor: Colors.border,
        marginVertical: 4,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 12,
        marginTop: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    refreshBtn: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.primary,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: Colors.textMuted,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'center',
    },
});

export default HomeScreen;
