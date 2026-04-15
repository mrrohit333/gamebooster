import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '../theme/colors';

const PerformanceCard = ({ title, value, unit, icon, color, percentage }) => {
    return (
        <View style={[styles.container, { borderColor: color + '30' }]}>
            <Text style={styles.icon}>{icon}</Text>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.valueRow}>
                <Text style={[styles.value, { color }]}>{value}</Text>
                <Text style={styles.unit}>{unit}</Text>
            </View>
            {percentage !== undefined && (
                <View style={styles.progressBg}>
                    <View
                        style={[
                            styles.progressFill,
                            {
                                width: `${Math.min(percentage, 100)}%`,
                                backgroundColor: color,
                            },
                        ]}
                    />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.card,
        borderRadius: 14,
        padding: 14,
        flex: 1,
        marginHorizontal: 4,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: 'center',
    },
    icon: {
        fontSize: 24,
        marginBottom: 6,
    },
    title: {
        fontSize: 11,
        fontWeight: '600',
        color: Colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 6,
    },
    valueRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    value: {
        fontSize: 22,
        fontWeight: '800',
        color: Colors.primary,
    },
    unit: {
        fontSize: 12,
        color: Colors.textMuted,
        marginLeft: 3,
        fontWeight: '600',
    },
    progressBg: {
        width: '100%',
        height: 4,
        backgroundColor: Colors.surfaceLight,
        borderRadius: 2,
        marginTop: 8,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 2,
    },
});

export default PerformanceCard;
