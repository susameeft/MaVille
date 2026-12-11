import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

/** 1234567 → « 1 234 567 » (espaces fines entre les milliers). */
export function formatMoney(value: number): string {
  return Math.floor(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

interface Props {
  amount: number;
  top: number;
}

/** Compteur d'argent affiché en haut à gauche, par-dessus la carte. */
export default function MoneyBadge({ amount, top }: Props) {
  return (
    <View style={[styles.badge, { top }]} pointerEvents="none">
      <Text style={styles.coin}>🪙</Text>
      <Text style={styles.amount} numberOfLines={1}>
        {formatMoney(amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 999,
    paddingLeft: 10,
    paddingRight: 16,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  coin: { fontSize: 20, marginRight: 6 },
  amount: { fontSize: 18, fontWeight: '800', color: colors.ink, fontVariant: ['tabular-nums'] },
});
