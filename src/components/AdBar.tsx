import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatMoney } from '../format';
import { colors } from '../theme';
import { tapLight } from './haptics';

interface Props {
  coinsReward: number;
  coinsCooldownS: number;
  boostCooldownS: number;
  onCoins: () => void;
  onBoost: () => void;
}

function AdButton({ label, detail, cooldownS, color, onPress }: {
  label: string;
  detail: string;
  cooldownS: number;
  color: string;
  onPress: () => void;
}) {
  const waiting = cooldownS > 0;
  return (
    <Pressable
      disabled={waiting}
      onPress={() => {
        tapLight();
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: waiting ? colors.lockedTile : color },
        pressed && { transform: [{ scale: 0.96 }] },
      ]}
    >
      <Text style={[styles.label, waiting && styles.waitingText]}>📺 {label}</Text>
      <Text style={[styles.detail, waiting && styles.waitingText]}>{waiting ? `Dans ${cooldownS} s` : detail}</Text>
    </Pressable>
  );
}

function AdBar({ coinsReward, coinsCooldownS, boostCooldownS, onCoins, onBoost }: Props) {
  return (
    <View style={styles.bar}>
      <AdButton
        label={`+${formatMoney(coinsReward)}`}
        detail="Pièces gratuites"
        cooldownS={coinsCooldownS}
        color={colors.gold}
        onPress={onCoins}
      />
      <AdButton label="Revenus x2" detail="Pendant 5 min" cooldownS={boostCooldownS} color={colors.boost} onPress={onBoost} />
    </View>
  );
}

export default memo(AdBar);

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  button: { flex: 1, borderRadius: 18, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', minHeight: 64 },
  label: { color: '#fff', fontSize: 17, fontWeight: '800' },
  detail: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '600', marginTop: 2 },
  waitingText: { color: colors.muted },
});
