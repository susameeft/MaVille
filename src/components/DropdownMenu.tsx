import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface MenuItem {
  key: string;
  label: string;
  icon: IconName;
}

interface Props {
  visible: boolean;
  top: number;
  items: MenuItem[];
  onSelect: (key: string) => void;
  onClose: () => void;
}

/** Menu qui se déroule sous le bouton en haut à droite. Toucher ailleurs le referme. */
export default function DropdownMenu({ visible, top, items, onSelect, onClose }: Props) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      anim.setValue(0);
      Animated.timing(anim, { toValue: 1, duration: 160, useNativeDriver: true }).start();
    }
  }, [visible, anim]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] });

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer le menu" />
      <Animated.View style={[styles.menu, { top, opacity: anim, transform: [{ translateY }] }]}>
        {items.map((item, i) => (
          <Pressable
            key={item.key}
            onPress={() => {
              onClose();
              onSelect(item.key);
            }}
            style={({ pressed }) => [styles.item, i > 0 && styles.separator, pressed && styles.pressed]}
          >
            <Ionicons name={item.icon} size={20} color={colors.ink} />
            <Text style={styles.label}>{item.label}</Text>
          </Pressable>
        ))}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    right: 10,
    minWidth: 210,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
  separator: { borderTopWidth: 1, borderTopColor: colors.line },
  label: { fontSize: 15, fontWeight: '600', color: colors.ink },
  pressed: { backgroundColor: 'rgba(0,0,0,0.05)' },
});
