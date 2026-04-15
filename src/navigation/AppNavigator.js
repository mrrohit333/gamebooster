import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '../theme/colors';

import HomeScreen from '../screens/HomeScreen';
import GameDetailScreen from '../screens/GameDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import DeviceScanScreen from '../screens/DeviceScanScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TabIcon = ({ label, emoji, focused }) => (
    <View style={[tabStyles.container, focused && tabStyles.focused]}>
        <Text style={[tabStyles.emoji, focused && tabStyles.emojiFocused]}>
            {emoji}
        </Text>
        <Text style={[tabStyles.label, focused && tabStyles.labelFocused]}>
            {label}
        </Text>
    </View>
);

const tabStyles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 6,
    },
    focused: {},
    emoji: {
        fontSize: 20,
        opacity: 0.5,
    },
    emojiFocused: {
        fontSize: 22,
        opacity: 1,
    },
    label: {
        fontSize: 10,
        fontWeight: '600',
        color: Colors.textMuted,
        marginTop: 4,
    },
    labelFocused: {
        color: Colors.primary,
        fontWeight: '700',
    },
});

const HomeStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: Colors.background },
        }}>
        <Stack.Screen name="HomeMain" component={HomeScreen} />
        <Stack.Screen
            name="GameDetail"
            component={GameDetailScreen}
            options={{
                headerShown: true,
                headerTitle: 'Game Settings',
                headerStyle: {
                    backgroundColor: Colors.background,
                },
                headerTintColor: Colors.primary,
                headerTitleStyle: {
                    fontWeight: '700',
                    color: Colors.textPrimary,
                },
            }}
        />
    </Stack.Navigator>
);

const AppNavigator = () => {
    return (
        <NavigationContainer>
            <Tab.Navigator
                screenOptions={{
                    headerShown: false,
                    tabBarStyle: {
                        backgroundColor: Colors.surface,
                        borderTopColor: Colors.border,
                        borderTopWidth: 1,
                        height: 65,
                        paddingBottom: 8,
                        paddingTop: 4,
                        elevation: 20,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: -4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 8,
                    },
                    tabBarActiveTintColor: Colors.primary,
                    tabBarInactiveTintColor: Colors.textMuted,
                    tabBarShowLabel: false,
                }}>
                <Tab.Screen
                    name="Home"
                    component={HomeStack}
                    options={{
                        tabBarIcon: ({ focused }) => (
                            <TabIcon label="Games" emoji="🎮" focused={focused} />
                        ),
                    }}
                />
                <Tab.Screen
                    name="DeviceScan"
                    component={DeviceScanScreen}
                    options={{
                        tabBarIcon: ({ focused }) => (
                            <TabIcon label="Scanner" emoji="📊" focused={focused} />
                        ),
                    }}
                />
                <Tab.Screen
                    name="Settings"
                    component={SettingsScreen}
                    options={{
                        tabBarIcon: ({ focused }) => (
                            <TabIcon label="Settings" emoji="⚙️" focused={focused} />
                        ),
                    }}
                />
            </Tab.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
