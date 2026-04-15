import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '../theme/colors';

const Header = ({ title, subtitle }) => {
    return (
        <View style={styles.container}>
            <View style={styles.titleRow}>
                <Text style={styles.logo}>⚡</Text>
                <Text style={styles.title}>{title}</Text>
            </View>
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 12,
        backgroundColor: Colors.background,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logo: {
        fontSize: 24,
        marginRight: 10,
    },
    title: {
        fontSize: 26,
        fontWeight: '900',
        color: Colors.textPrimary,
        letterSpacing: 0.5,
    },
    subtitle: {
        fontSize: 13,
        color: Colors.textMuted,
        marginTop: 4,
        marginLeft: 36,
    },
});

export default Header;
