import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatMoney, formatTimer } from '../format';
import { colors } from '../theme';

interface Props {
  money: number;
  incomePerSec: number;
  boostLeftMs: number;
  onLongPressTitle: () => void;
}

function Header({ money, incomePerSec, boostLeftMs, onLongPressTitle }: Props) {
  const boosted = boostLeftMs > 0;
  return (
    <View style={styles.wrap}>
      <Pressable onLongPress={onLongPressTitle} delayLongPress={800} hitSlop={8}>
        <Text style={styles.title}>MES TERRES</Text>
      </Pressable>
      <View style={styles.moneyRow}>
        <Text style={styles.coin}>🪙</Text>
        <Text style={styles.money} numberOfLines={1} adjustsFontSizeToFit>
          {formatMoney(money)}
        </Text>
      </View>
      <View style={styles.incomeRow}>
        <Text style={[styles.income, boosted && { color: colors.boost }]}>+{formatMoney(incomePerSec)} / s</Text>
        {boosted && (
          <View style={styles.boostBadge}>
            <Text style={styles.boostText}>⚡ x2 · {formatTimer(boostLeftMs)}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default memo(Header);

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 8, paddingBottom: 14, paddingHorizontal: 16 },
  title: { fontSize: 13, fontWeight: '800', letterSpacing: 2, color: colors.muted },
  moneyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  coin: { fontSize: 32, marginRight: 8 },
  money: { fontSize: 44, fontWeight: '800', color: colors.ink, fontVariant: ['tabular-nums'] },
  incomeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2, minHeight: 28 },
  income: { fontSize: 17, fontWeight: '700', color: colors.green, fontVariant: ['tabular-nums'] },
  boostBadge: { backgroundColor: colors.boost, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  boostText: { color: '#fff', fontWeight: '800', fontSize: 13, fontVariant: ['tabular-nums'] },
});
