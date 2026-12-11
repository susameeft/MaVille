import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface BarButton {
  key: string;
  label: string;
  icon: IconName;
}

interface Props {
  buttons: BarButton[];
  active: string;
  bottomInset: number;
  onPress: (key: string) => void;
}

export default function BottomBar({ buttons, active, bottomInset, onPress }: Props) {
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottomInset, 10) }]}>
      {buttons.map((b) => {
        const on = b.key === active;
        return (
          <Pressable
            key={b.key}
            onPress={() => onPress(b.key)}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={b.label}
          >
            <View style={[styles.iconWrap, on && styles.iconWrapOn]}>
              <Ionicons name={b.icon} size={24} color={on ? colors.accent : colors.muted} />
            </View>
            <Text style={[styles.label, on && styles.labelOn]}>{b.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  button: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  pressed: { opacity: 0.6 },
  iconWrap: { width: 56, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  iconWrapOn: { backgroundColor: 'rgba(47, 143, 91, 0.14)' },
  label: { fontSize: 12, fontWeight: '600', color: colors.muted, marginTop: 2 },
  labelOn: { color: colors.accent, fontWeight: '800' },
});
