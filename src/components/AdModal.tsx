import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AD_DURATION_S } from '../game';
import { colors } from '../theme';
import { tapSuccess } from './haptics';

interface Props {
  visible: boolean;
  rewardLabel: string;
  onReward: () => void;
  onClose: () => void;
}

/**
 * Pub simulée : un écran de quelques secondes, puis la récompense.
 * Sera remplacée par une vraie pub récompensée (AdMob) dans la version Google Play.
 */
export default function AdModal({ visible, rewardLabel, onReward, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      {visible && <AdContent rewardLabel={rewardLabel} onReward={onReward} onClose={onClose} />}
    </Modal>
  );
}

function AdContent({ rewardLabel, onReward, onClose }: Omit<Props, 'visible'>) {
  const [left, setLeft] = useState(AD_DURATION_S);
  const progress = useRef(new Animated.Value(0)).current;
  const done = left <= 0;

  useEffect(() => {
    const start = Date.now();
    Animated.timing(progress, { toValue: 1, duration: AD_DURATION_S * 1000, useNativeDriver: false }).start();
    const id = setInterval(() => {
      const remaining = Math.max(0, AD_DURATION_S - Math.floor((Date.now() - start) / 1000));
      setLeft(remaining);
      if (remaining <= 0) {
        clearInterval(id);
        tapSuccess();
      }
    }, 200);
    return () => clearInterval(id);
  }, [progress]);

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.backdrop}>
      <Pressable style={styles.close} onPress={onClose} hitSlop={12}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>
      <Text style={styles.tag}>PUBLICITÉ (SIMULÉE)</Text>
      <Text style={styles.big}>{done ? '🎁' : '📺'}</Text>
      <Text style={styles.message}>
        {done ? 'Récompense débloquée !' : `Encore ${left} s…`}
      </Text>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width }]} />
      </View>
      <Pressable
        disabled={!done}
        onPress={onReward}
        style={({ pressed }) => [styles.reward, !done && styles.rewardDisabled, pressed && { transform: [{ scale: 0.96 }] }]}
      >
        <Text style={styles.rewardText}>{done ? `Récupérer ${rewardLabel}` : rewardLabel}</Text>
      </Pressable>
      {!done && <Text style={styles.hint}>Si tu fermes avant la fin, pas de récompense.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(20,24,20,0.94)', alignItems: 'center', justifyContent: 'center', padding: 32 },
  close: { position: 'absolute', top: 54, right: 22, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  tag: { color: 'rgba(255,255,255,0.6)', fontWeight: '800', letterSpacing: 2, fontSize: 12 },
  big: { fontSize: 80, marginVertical: 18 },
  message: { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 18 },
  track: { width: '100%', height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.gold },
  reward: { marginTop: 28, backgroundColor: colors.green, borderRadius: 18, paddingVertical: 16, paddingHorizontal: 26, minWidth: 220, alignItems: 'center' },
  rewardDisabled: { backgroundColor: 'rgba(255,255,255,0.15)' },
  rewardText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  hint: { color: 'rgba(255,255,255,0.5)', marginTop: 14, fontSize: 13 },
});
