import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Polygon, Polyline, PROVIDER_GOOGLE, type MapPressEvent, type Region } from 'react-native-maps';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomBar, { type BarButton } from './src/components/BottomBar';
import BuyBubble from './src/components/BuyBubble';
import { mapStyle } from './src/mapStyle';
import {
  MAX_GRID_LAT_DELTA,
  PARIS_CENTER,
  gridLines,
  parcelAt,
  parcelCorners,
  parcelFromId,
  parcelTop,
  type Parcel,
} from './src/parcels';
import { colors } from './src/theme';

const BUTTONS: BarButton[] = [
  { key: 'map', label: 'Carte', icon: 'map' },
  { key: 'parcels', label: 'Mes parcelles', icon: 'grid' },
  { key: 'shop', label: 'Boutique', icon: 'storefront' },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Screen />
    </SafeAreaProvider>
  );
}

function Screen() {
  const insets = useSafeAreaInsets();
  const [region, setRegion] = useState<Region>(PARIS_CENTER);
  const [selected, setSelected] = useState<Parcel | null>(null);
  const [owned, setOwned] = useState<string[]>([]);

  const lines = useMemo(() => gridLines(region), [region]);
  const zoomedOut = region.latitudeDelta > MAX_GRID_LAT_DELTA;

  const onMapPress = useCallback(
    (e: MapPressEvent) => {
      if (zoomedOut) return;
      const parcel = parcelAt(e.nativeEvent.coordinate);
      if (!parcel || owned.includes(parcel.id) || parcel.id === selected?.id) {
        setSelected(null);
        return;
      }
      setSelected(parcel);
    },
    [zoomedOut, owned, selected],
  );

  // Pas de prix pour l'instant : la parcelle passe simplement en « possédée ».
  const onBuy = useCallback(() => {
    if (!selected) return;
    setOwned((list) => [...list, selected.id]);
    setSelected(null);
  }, [selected]);

  return (
    <View style={styles.screen}>
      <View style={styles.mapWrap}>
        <MapView
          style={StyleSheet.absoluteFill}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          initialRegion={PARIS_CENTER}
          customMapStyle={mapStyle}
          minZoomLevel={11}
          maxZoomLevel={19}
          showsPointsOfInterests={false}
          showsBuildings={false}
          showsIndoors={false}
          showsTraffic={false}
          showsCompass={false}
          toolbarEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          mapPadding={{ top: insets.top, right: 0, bottom: 0, left: 0 }}
          onRegionChangeComplete={setRegion}
          onPress={onMapPress}
        >
          {lines.map((line) => (
            <Polyline key={line.key} coordinates={line.coordinates} strokeColor={colors.grid} strokeWidth={1} />
          ))}
          {owned.map((id) => (
            <Polygon
              key={id}
              coordinates={parcelCorners(parcelFromId(id))}
              fillColor={colors.ownedFill}
              strokeColor={colors.accentDark}
              strokeWidth={2}
            />
          ))}
          {selected && (
            <Polygon
              coordinates={parcelCorners(selected)}
              fillColor={colors.selectedFill}
              strokeColor={colors.accent}
              strokeWidth={3}
            />
          )}
          {selected && <BuyBubble key={selected.id} coordinate={parcelTop(selected)} onBuy={onBuy} />}
        </MapView>

        {zoomedOut && (
          <View style={[styles.hint, { top: insets.top + 12 }]} pointerEvents="none">
            <Text style={styles.hintText}>Zoome pour voir les parcelles</Text>
          </View>
        )}
      </View>

      <BottomBar buttons={BUTTONS} active="map" bottomInset={insets.bottom} onPress={() => {}} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  mapWrap: { flex: 1 },
  hint: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: 'rgba(46, 58, 47, 0.85)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  hintText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
