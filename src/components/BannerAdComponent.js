import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '../theme/colors';

const BannerAdComponent = () => {
    // AdMob banner component
    // In production, use react-native-google-mobile-ads BannerAd
    // For now, render a placeholder that shows the ad zone
    return (
        <View style={styles.container}>
            <View style={styles.adBanner}>
                <Text style={styles.adLabel}>AD</Text>
                <Text style={styles.adText}>Google AdMob Banner</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        alignItems: 'center',
    },
    adBanner: {
        width: '100%',
        height: 60,
        backgroundColor: Colors.surface,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.border,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    adLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: Colors.warning,
        backgroundColor: Colors.warning + '20',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        marginRight: 8,
    },
    adText: {
        fontSize: 12,
        color: Colors.textMuted,
    },
});

export default BannerAdComponent;
