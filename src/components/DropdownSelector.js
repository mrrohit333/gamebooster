import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    FlatList,
    StyleSheet,
} from 'react-native';
import Colors from '../theme/colors';

const DropdownSelector = ({ label, options, selectedValue, onSelect }) => {
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <TouchableOpacity
                style={styles.selector}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.7}>
                <Text style={styles.selectedText}>{selectedValue}</Text>
                <Text style={styles.chevron}>▼</Text>
            </TouchableOpacity>

            <Modal
                transparent
                visible={modalVisible}
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}>
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setModalVisible(false)}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{label}</Text>
                        <FlatList
                            data={options}
                            keyExtractor={item => item.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.option,
                                        item === selectedValue && styles.optionSelected,
                                    ]}
                                    onPress={() => {
                                        onSelect(item);
                                        setModalVisible(false);
                                    }}>
                                    <Text
                                        style={[
                                            styles.optionText,
                                            item === selectedValue && styles.optionTextSelected,
                                        ]}>
                                        {item}
                                    </Text>
                                    {item === selectedValue && (
                                        <Text style={styles.checkmark}>✓</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textSecondary,
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
    },
    selector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surfaceLight,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    selectedText: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    chevron: {
        fontSize: 10,
        color: Colors.primary,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 20,
        width: '100%',
        maxHeight: 400,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 16,
        textAlign: 'center',
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 10,
        marginBottom: 4,
    },
    optionSelected: {
        backgroundColor: Colors.primary + '20',
    },
    optionText: {
        fontSize: 16,
        color: Colors.textPrimary,
    },
    optionTextSelected: {
        color: Colors.primary,
        fontWeight: '700',
    },
    checkmark: {
        fontSize: 16,
        color: Colors.primary,
        fontWeight: '700',
    },
});

export default DropdownSelector;
