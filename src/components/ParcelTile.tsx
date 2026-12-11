import { memo, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Zone, ZoneId } from '../game';
import { formatMoney } from '../format';
import type { BuyResult } from '../useGame';
import { colors } from '../theme';
import { tapSuccess, tapWarning } from './haptics';

interface Props {
  zone: Zone;
  index: number;
  owned: boolean;
  price: number;
  affordable: boolean;
  onBuy: (zoneId: ZoneId, index: number) => BuyResult;
}

function ParcelTile({ zone, index, owned, price, affordable, onBuy }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const floatUp = useRef(new Animated.Value(1)).current;
  const wasOwned = useRef(owned);

  // Petite animation « pop » + texte « +X/s » qui s'envole à l'achat.
  useEffect(() => {
    if (owned && !wasOwned.current) {
      scale.setValue(0.6);
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
      floatUp.setValue(0);
      Animated.timing(floatUp, { toValue: 1, duration: 900, useNativeDriver: true }).start();
    }
    wasOwned.current = owned;
  }, [owned, scale, floatUp]);

  const press = () => {
    if (owned) return;
    const result = onBuy(zone.id, index);
    if (result === 'ok') {
      tapSuccess();
    } else if (result === 'too-expensive') {
      tapWarning();
      shake.setValue(0);
      Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 50, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 70, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
  };

  const translateX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-6, 6] });
  const floatY = floatUp.interpolate({ inputRange: [0, 1], outputRange: [0, -34] });
  const floatOpacity = floatUp.interpolate({ inputRange: [0, 0.2, 0.7, 1], outputRange: [0, 1, 1, 0] });

  return (
    <Animated.View style={[styles.cell, { transform: [{ scale }, { translateX }] }]}>
      <Pressable
        onPress={press}
        disabled={owned}
        style={({ pressed }) => [
          styles.tile,
          owned ? { backgroundColor: zone.color, borderColor: zone.color } : styles.free,
          pressed && !owned && styles.pressed,
        ]}
      >
        {owned ? (
          <Text style={styles.emoji}>{zone.emoji}</Text>
        ) : (
          <View style={[styles.priceWrap, !affordable && styles.dim]}>
            <Text style={styles.buyLabel}>Acheter</Text>
            <Text style={styles.price} numberOfLines={1} adjustsFontSizeToFit>
              🪙 {formatMoney(price)}
            </Text>
          </View>
        )}
      </Pressable>
      <Animated.Text
        pointerEvents="none"
        style={[styles.float, { opacity: floatOpacity, transform: [{ translateY: floatY }] }]}
      >
        +{formatMoney(zone.income)}/s
      </Animated.Text>
    </Animated.View>
  );
}

export default memo(ParcelTile);

const styles = StyleSheet.create({
  cell: { flex: 1, aspectRatio: 1 },
  tile: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  free: { backgroundColor: colors.freeTile, borderColor: colors.line, borderStyle: 'dashed' },
  pressed: { transform: [{ scale: 0.95 }] },
  emoji: { fontSize: 34 },
  priceWrap: { alignItems: 'center' },
  dim: { opacity: 0.4 },
  buyLabel: { fontSize: 11, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  price: { fontSize: 15, fontWeight: '800', color: colors.ink, marginTop: 2, fontVariant: ['tabular-nums'] },
  float: {
    position: 'absolute',
    alignSelf: 'center',
    top: '35%',
    fontSize: 15,
    fontWeight: '900',
    color: colors.greenDark,
    textShadowColor: '#fff',
    textShadowRadius: 4,
  },
});
