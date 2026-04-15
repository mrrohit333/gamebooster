import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Colors from '../theme/colors';

const GameCard = ({ game, onPress, index }) => {
    const gameIcons = {
        'com.tencent.ig': '🎯',
        'com.dts.freefireth': '🔥',
        'com.dts.freefiremax': '🔥',
        'com.activision.callofduty.shooter': '🎖️',
        'com.miHoYo.GenshinImpact': '⚔️',
        'com.supercell.clashroyale': '👑',
        'com.supercell.clashofclans': '🏰',
        'com.mobile.legends': '🗡️',
        'com.roblox.client': '🧱',
        'com.mojang.minecraftpe': '⛏️',
        'com.pubg.krmobile': '🎯',
        'com.pubg.newstate': '🎯',
        'com.epicgames.fortnite': '🏗️',
        'com.riotgames.league.wildrift': '⚡',
        'com.innersloth.spacemafia': '🚀',
        'com.nianticlabs.pokemongo': '🐾',
        'com.supercell.brawlstars': '💥',
        'com.axlebolt.standoff2': '🔫',
    };

    const emoji = gameIcons[game.packageName] || '🎮';

    return (
        <TouchableOpacity
            style={[styles.container, index === 0 && styles.firstCard]}
            onPress={onPress}
            activeOpacity={0.7}>
            <View style={styles.iconContainer}>
                {game.icon && game.icon.length > 10 ? (
                    <Image
                        source={{ uri: `data:image/png;base64,${game.icon}` }}
                        style={styles.icon}
                    />
                ) : (
                    <Text style={styles.emojiIcon}>{emoji}</Text>
                )}
            </View>
            <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>
                    {game.appName}
                </Text>
                <Text style={styles.packageName} numberOfLines={1}>
                    {game.packageName}
                </Text>
            </View>
            <View style={styles.arrowContainer}>
                <Text style={styles.arrow}>›</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.card,
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    firstCard: {
        borderColor: Colors.primary + '40',
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: Colors.surfaceLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    icon: {
        width: 40,
        height: 40,
        borderRadius: 8,
    },
    emojiIcon: {
        fontSize: 26,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    packageName: {
        fontSize: 11,
        color: Colors.textMuted,
        fontFamily: 'monospace',
    },
    arrowContainer: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: Colors.surfaceLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    arrow: {
        fontSize: 20,
        color: Colors.primary,
        fontWeight: '700',
    },
});

export default GameCard;
