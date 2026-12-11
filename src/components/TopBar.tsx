import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatMoney } from '../format';
import { colors } from '../theme';

interface Props {
  money: number;
  topInset: number;
  onMenu: () => void;
}

/** Bandeau blanc du haut : l'argent à gauche, le bouton du menu à droite. */
export default function TopBar({ money, topInset, onMenu }: Props) {
  return (
    <View style={[styles.bar, { paddingTop: topInset }]}>
      <View style={styles.row}>
        <View style={styles.money}>
          <Text style={styles.bill}>💵</Text>
          <Text style={styles.amount} numberOfLines={1}>
            {formatMoney(money)}
          </Text>
        </View>
        <Pressable
          onPress={onMenu}
          hitSlop={10}
          style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le menu"
        >
          <Ionicons name="menu" size={26} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}

export const TOP_BAR_HEIGHT = 52;

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    zIndex: 2,
  },
  row: {
    height: TOP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  money: { flexDirection: 'row', alignItems: 'center' },
  bill: { fontSize: 15, marginRight: 5 },
  amount: { fontSize: 14, fontWeight: '800', color: colors.ink, fontVariant: ['tabular-nums'] },
  menuButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: 'rgba(0,0,0,0.06)' },
});
