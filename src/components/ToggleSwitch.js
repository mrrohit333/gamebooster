import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import Colors from '../theme/colors';

const ToggleSwitch = ({ label, value, onToggle, description }) => {
    return (
        <View style={styles.container}>
            <View style={styles.textContainer}>
                <Text style={styles.label}>{label}</Text>
                {description && <Text style={styles.description}>{description}</Text>}
            </View>
            <Switch
                value={value}
                onValueChange={onToggle}
                trackColor={{ false: Colors.surfaceLight, true: Colors.primary + '60' }}
                thumbColor={value ? Colors.primary : Colors.textMuted}
                ios_backgroundColor={Colors.surfaceLight}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 4,
    },
    textContainer: {
        flex: 1,
        marginRight: 12,
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    description: {
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 4,
    },
});

export default ToggleSwitch;
