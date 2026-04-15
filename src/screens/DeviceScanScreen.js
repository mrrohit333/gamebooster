import React from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import Colors from '../theme/colors';
import Header from '../components/Header';
import useSystemInfo from '../hooks/useSystemInfo';

const DeviceScanScreen = () => {
    const { cpuUsage, ramUsage, batteryInfo, deviceInfo, performanceScore, isLoading } =
        useSystemInfo(1500);

    if (isLoading) {
        return (
            <View style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.loadingText}>Scanning device...</Text>
            </View>
        );
    }

    const getGradeColor = grade => {
        switch (grade) {
            case 'S':
                return Colors.primary;
            case 'A':
                return Colors.info;
            case 'B':
                return Colors.warning;
            case 'C':
                return Colors.warningDark;
            case 'D':
                return Colors.danger;
            default:
                return Colors.textMuted;
        }
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <Header title="Device Scan" subtitle="Performance analysis & recommendations" />

            {/* Performance Score */}
            {performanceScore && (
                <View style={styles.section}>
                    <View style={styles.scoreCard}>
                        <View style={styles.scoreCircle}>
                            <Text
                                style={[
                                    styles.gradeText,
                                    { color: getGradeColor(performanceScore.grade) },
                                ]}>
                                {performanceScore.grade}
                            </Text>
                            <Text style={styles.scoreNumber}>{performanceScore.score}/100</Text>
                        </View>
                        <Text style={styles.scoreTitle}>Performance Score</Text>
                        <Text style={styles.scoreRecommendation}>
                            {performanceScore.recommendation}
                        </Text>
                        <View style={styles.scoreBarBg}>
                            <View
                                style={[
                                    styles.scoreBarFill,
                                    {
                                        width: `${performanceScore.score}%`,
                                        backgroundColor: getGradeColor(performanceScore.grade),
                                    },
                                ]}
                            />
                        </View>
                    </View>
                </View>
            )}

            {/* Live Performance */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📊 Live Performance</Text>
                <View style={styles.card}>
                    <MetricBar
                        label="CPU Usage"
                        value={`${Math.round(cpuUsage)}%`}
                        percentage={cpuUsage}
                        icon="⚡"
                        color={cpuUsage > 80 ? Colors.danger : cpuUsage > 50 ? Colors.warning : Colors.primary}
                    />
                    <MetricBar
                        label="RAM Usage"
                        value={`${Math.round(ramUsage.used)} MB / ${Math.round(ramUsage.total)} MB`}
                        percentage={ramUsage.percentage}
                        icon="💾"
                        color={
                            ramUsage.percentage > 80
                                ? Colors.danger
                                : ramUsage.percentage > 60
                                    ? Colors.warning
                                    : Colors.primary
                        }
                    />
                    <MetricBar
                        label="Battery"
                        value={`${batteryInfo.level}% ${batteryInfo.isCharging ? '⚡ Charging' : ''}`}
                        percentage={batteryInfo.level}
                        icon="🔋"
                        color={batteryInfo.level > 50 ? Colors.primary : batteryInfo.level > 20 ? Colors.warning : Colors.danger}
                    />
                    {batteryInfo.temperature > 0 && (
                        <MetricBar
                            label="Temperature"
                            value={`${batteryInfo.temperature}°C`}
                            percentage={(batteryInfo.temperature / 50) * 100}
                            icon="🌡️"
                            color={
                                batteryInfo.temperature > 42
                                    ? Colors.danger
                                    : batteryInfo.temperature > 35
                                        ? Colors.warning
                                        : Colors.primary
                            }
                        />
                    )}
                </View>
            </View>

            {/* Device Info */}
            {deviceInfo && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>📱 Device Information</Text>
                    <View style={styles.card}>
                        <InfoRow label="Brand" value={deviceInfo.brand?.toUpperCase()} />
                        <InfoRow label="Model" value={deviceInfo.model} />
                        <InfoRow label="Android" value={`${deviceInfo.androidVersion} (SDK ${deviceInfo.sdkVersion})`} />
                        <InfoRow label="CPU Cores" value={`${deviceInfo.cpuCores} cores`} />
                        {deviceInfo.cpuMaxFreqMHz > 0 && (
                            <InfoRow label="CPU Freq" value={`${deviceInfo.cpuMaxFreqMHz} MHz`} />
                        )}
                        <InfoRow label="Architecture" value={deviceInfo.cpuArch} />
                        <InfoRow
                            label="Total RAM"
                            value={`${deviceInfo.totalRamGB?.toFixed(1)} GB`}
                        />
                    </View>
                </View>
            )}

            {/* Optimization Tips */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>💡 Optimization Tips</Text>
                <View style={styles.card}>
                    <TipItem
                        icon="🔋"
                        text="Keep battery above 20% for optimal gaming performance"
                    />
                    <TipItem
                        icon="❄️"
                        text="Keep device cool — high temps cause CPU throttling"
                    />
                    <TipItem
                        icon="📡"
                        text="Use WiFi instead of mobile data for lower latency"
                    />
                    <TipItem
                        icon="🚫"
                        text="Close unused apps before gaming to free RAM"
                    />
                    <TipItem
                        icon="💾"
                        text="Maintain at least 2 GB free storage for game caches"
                    />
                </View>
            </View>

            <View style={{ height: 100 }} />
        </ScrollView>
    );
};

const MetricBar = ({ label, value, percentage, icon, color }) => (
    <View style={metricStyles.container}>
        <View style={metricStyles.header}>
            <View style={metricStyles.labelRow}>
                <Text style={metricStyles.icon}>{icon}</Text>
                <Text style={metricStyles.label}>{label}</Text>
            </View>
            <Text style={[metricStyles.value, { color }]}>{value}</Text>
        </View>
        <View style={metricStyles.barBg}>
            <View
                style={[
                    metricStyles.barFill,
                    { width: `${Math.min(percentage || 0, 100)}%`, backgroundColor: color },
                ]}
            />
        </View>
    </View>
);

const metricStyles = StyleSheet.create({
    container: {
        marginBottom: 18,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        fontSize: 16,
        marginRight: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    value: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
    },
    barBg: {
        height: 6,
        backgroundColor: Colors.surfaceLight,
        borderRadius: 3,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        borderRadius: 3,
    },
});

const InfoRow = ({ label, value }) => (
    <View style={infoStyles.row}>
        <Text style={infoStyles.label}>{label}</Text>
        <Text style={infoStyles.value}>{value}</Text>
    </View>
);

const infoStyles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    label: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    value: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
});

const TipItem = ({ icon, text }) => (
    <View style={tipStyles.container}>
        <Text style={tipStyles.icon}>{icon}</Text>
        <Text style={tipStyles.text}>{text}</Text>
    </View>
);

const tipStyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 10,
    },
    icon: {
        fontSize: 18,
        marginRight: 12,
        marginTop: 1,
    },
    text: {
        flex: 1,
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 20,
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    center: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: Colors.textMuted,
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
        padding: 18,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    scoreCard: {
        backgroundColor: Colors.card,
        borderRadius: 20,
        padding: 28,
        borderWidth: 1,
        borderColor: Colors.primary + '30',
        alignItems: 'center',
    },
    scoreCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: Colors.surfaceLight,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: Colors.primary + '40',
        marginBottom: 16,
    },
    gradeText: {
        fontSize: 42,
        fontWeight: '900',
    },
    scoreNumber: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textMuted,
        marginTop: -2,
    },
    scoreTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: 8,
    },
    scoreRecommendation: {
        fontSize: 13,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 16,
    },
    scoreBarBg: {
        width: '100%',
        height: 6,
        backgroundColor: Colors.surfaceLight,
        borderRadius: 3,
        overflow: 'hidden',
    },
    scoreBarFill: {
        height: '100%',
        borderRadius: 3,
    },
});

export default DeviceScanScreen;
