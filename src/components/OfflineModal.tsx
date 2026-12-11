import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDuration, formatMoney } from '../format';
import type { OfflineReport } from '../useGame';
import { colors } from '../theme';

interface Props {
  report: OfflineReport | null;
  visible: boolean;
  onOk: () => void;
  onDouble: () => void;
}

export default function OfflineModal({ report, visible, onOk, onDouble }: Props) {
  return (
    <Modal visible={visible && !!report} transparent animationType="fade" onRequestClose={onOk} statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.emoji}>🌄</Text>
          <Text style={styles.title}>Bon retour !</Text>
          <Text style={styles.text}>
            Pendant ton absence ({formatDuration(report?.seconds ?? 0)}), tes terres ont rapporté
          </Text>
          <Text style={styles.amount}>🪙 {formatMoney(report?.earned ?? 0)}</Text>
          <Pressable onPress={onDouble} style={({ pressed }) => [styles.double, pressed && styles.pressed]}>
            <Text style={styles.doubleText}>📺 Doubler (+{formatMoney(report?.earned ?? 0)})</Text>
          </Pressable>
          <Pressable onPress={onOk} style={({ pressed }) => [styles.ok, pressed && styles.pressed]}>
            <Text style={styles.okText}>Super !</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,36,30,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 380, backgroundColor: colors.card, borderRadius: 26, padding: 24, alignItems: 'center' },
  emoji: { fontSize: 56 },
  title: { fontSize: 26, fontWeight: '800', color: colors.ink, marginTop: 6 },
  text: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 8 },
  amount: { fontSize: 34, fontWeight: '800', color: colors.ink, marginVertical: 14 },
  double: { width: '100%', backgroundColor: colors.gold, borderRadius: 16, paddingVertical: 15, alignItems: 'center' },
  doubleText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  ok: { width: '100%', paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  okText: { color: colors.muted, fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.8 },
});
