import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import AdBar from './src/components/AdBar';
import AdModal from './src/components/AdModal';
import Header from './src/components/Header';
import OfflineModal from './src/components/OfflineModal';
import ZoneCard from './src/components/ZoneCard';
import { ZONES, adCoinsReward, baseIncome, isZoneUnlocked, multiplier, ownedCount, parcelPrice } from './src/game';
import { formatMoney } from './src/format';
import { colors } from './src/theme';
import { useGame } from './src/useGame';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Game />
    </SafeAreaProvider>
  );
}

function Game() {
  const insets = useSafeAreaInsets();
  const { state, loaded, now, offline, currentAd, buy, openAd, closeAd, rewardAd, dismissOffline, reset } = useGame();

  const confirmReset = useCallback(() => {
    const message = 'Tout recommencer depuis le début ? Ta partie sera effacée.';
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (window.confirm(message)) reset();
      return;
    }
    Alert.alert('Recommencer', message, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Effacer', style: 'destructive', onPress: reset },
    ]);
  }, [reset]);

  const openCoinsAd = useCallback(() => openAd('coins'), [openAd]);
  const openBoostAd = useCallback(() => openAd('boost'), [openAd]);
  const openOfflineAd = useCallback(() => openAd('offline'), [openAd]);

  if (!loaded) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator color={colors.green} size="large" />
      </View>
    );
  }

  const income = baseIncome(state);
  const coinsReward = adCoinsReward(state);
  const rewardLabel =
    currentAd === 'coins'
      ? `🪙 ${formatMoney(coinsReward)}`
      : currentAd === 'boost'
        ? '⚡ Revenus x2'
        : `🪙 ${formatMoney(offline?.earned ?? 0)}`;

  // On n'affiche que la première zone verrouillée : les suivantes restent une surprise.
  const firstLocked = ZONES.findIndex((_, i) => !isZoneUnlocked(state, i));
  const visibleZones = firstLocked === -1 ? ZONES : ZONES.slice(0, firstLocked + 1);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Header
        money={state.money}
        incomePerSec={income * multiplier(state, now)}
        boostLeftMs={Math.max(0, state.boostUntil - now)}
        onLongPressTitle={confirmReset}
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {visibleZones.map((zone, i) => {
          const count = ownedCount(state, zone.id);
          const price = parcelPrice(zone, count);
          const previous = i > 0 ? ZONES[i - 1] : undefined;
          return (
            <ZoneCard
              key={zone.id}
              zone={zone}
              owned={state.owned[zone.id]}
              price={price}
              affordable={state.money >= price}
              unlocked={isZoneUnlocked(state, i)}
              previousZone={previous}
              previousCount={previous ? ownedCount(state, previous.id) : 0}
              onBuy={buy}
            />
          );
        })}
        {firstLocked !== -1 && firstLocked < ZONES.length - 1 && (
          <Text style={styles.more}>D'autres terres t'attendent plus loin…</Text>
        )}
      </ScrollView>
      <View style={{ paddingBottom: Math.max(insets.bottom, 12), backgroundColor: colors.background }}>
        <AdBar
          coinsReward={coinsReward}
          coinsCooldownS={Math.ceil(Math.max(0, state.cooldowns.coins - now) / 1000)}
          boostCooldownS={Math.ceil(Math.max(0, state.cooldowns.boost - now) / 1000)}
          onCoins={openCoinsAd}
          onBoost={openBoostAd}
        />
      </View>
      <OfflineModal report={offline} visible={!currentAd} onOk={dismissOffline} onDouble={openOfflineAd} />
      <AdModal visible={!!currentAd} rewardLabel={rewardLabel} onReward={rewardAd} onClose={closeAd} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 24, width: '100%', maxWidth: 560, alignSelf: 'center' },
  more: { textAlign: 'center', color: colors.muted, fontStyle: 'italic', marginTop: 4, marginBottom: 8 },
});
