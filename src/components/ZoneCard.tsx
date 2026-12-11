import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PARCELS_PER_ZONE, UNLOCK_REQUIREMENT, Zone, ZoneId } from '../game';
import { formatMoney } from '../format';
import type { BuyResult } from '../useGame';
import { colors } from '../theme';
import ParcelTile from './ParcelTile';

interface Props {
  zone: Zone;
  owned: boolean[];
  price: number;
  affordable: boolean;
  unlocked: boolean;
  previousZone?: Zone;
  previousCount: number;
  onBuy: (zoneId: ZoneId, index: number) => BuyResult;
}

const COLUMNS = 3;

function ZoneCard({ zone, owned, price, affordable, unlocked, previousZone, previousCount, onBuy }: Props) {
  const count = owned.filter(Boolean).length;

  if (!unlocked) {
    return (
      <View style={[styles.card, styles.lockedCard]}>
        <Text style={styles.lockedEmoji}>🔒</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.lockedName}>
            {zone.emoji} {zone.name}
          </Text>
          <Text style={styles.lockedHint}>
            Possède {UNLOCK_REQUIREMENT} parcelles de {previousZone?.name ?? '?'} ({Math.min(previousCount, UNLOCK_REQUIREMENT)}/
            {UNLOCK_REQUIREMENT})
          </Text>
        </View>
      </View>
    );
  }

  const rows: number[][] = [];
  for (let i = 0; i < PARCELS_PER_ZONE; i += COLUMNS) {
    rows.push(Array.from({ length: Math.min(COLUMNS, PARCELS_PER_ZONE - i) }, (_, k) => i + k));
  }

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.name}>
          {zone.emoji} {zone.name}
        </Text>
        <Text style={styles.count}>
          {count}/{PARCELS_PER_ZONE}
        </Text>
      </View>
      <Text style={styles.sub}>
        +{formatMoney(zone.income)}/s par parcelle · total +{formatMoney(zone.income * count)}/s
      </Text>
      <View style={styles.grid}>
        {rows.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((i) => (
              <ParcelTile
                key={i}
                zone={zone}
                index={i}
                owned={owned[i]}
                price={price}
                affordable={affordable}
                onBuy={onBuy}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

export default memo(ZoneCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 20, fontWeight: '800', color: colors.ink },
  count: { fontSize: 15, fontWeight: '700', color: colors.muted, fontVariant: ['tabular-nums'] },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2, marginBottom: 12 },
  grid: { gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
  lockedCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.lockedTile, borderStyle: 'dashed' },
  lockedEmoji: { fontSize: 26 },
  lockedName: { fontSize: 17, fontWeight: '800', color: colors.muted },
  lockedHint: { fontSize: 13, color: colors.muted, marginTop: 2 },
});
