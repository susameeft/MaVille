import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  type CameraRef,
  type LngLatBounds,
  type PressEvent,
  type ViewStateChangeEvent,
} from '@maplibre/maplibre-react-native';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomBar, { type BarButton } from './src/components/BottomBar';
import BuyBubble from './src/components/BuyBubble';
import DropdownMenu, { type MenuItem } from './src/components/DropdownMenu';
import TopBar, { TOP_BAR_HEIGHT } from './src/components/TopBar';
import {
  GRID_MIN_ZOOM,
  PARIS_CENTER,
  START_BOUNDS,
  START_ZOOM,
  gridAround,
  parcelAt,
  parcelFromId,
  parcelTop,
  parcelsToGeoJSON,
  type Parcel,
} from './src/parcels';
import { FRANCE_BORDER, FRANCE_CAMERA_BOUNDS, isNearFrance, OUTSIDE_FRANCE_MASK } from './src/france';
import { colors } from './src/theme';

/** Fond de carte libre et gratuit (OpenFreeMap, données OpenStreetMap), style épuré. */
const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

const BUTTONS: BarButton[] = [
  { key: 'parcels', label: 'Mes parcelles', icon: 'grid' },
  { key: 'map', label: 'Carte', icon: 'map' },
  { key: 'shop', label: 'Boutique', icon: 'storefront' },
];

// Entrées du menu : elles ne mènent encore nulle part.
const MENU_ITEMS: MenuItem[] = [
  { key: 'settings', label: 'Paramètres', icon: 'settings-outline' },
  { key: 'help', label: 'Comment jouer', icon: 'help-circle-outline' },
  { key: 'about', label: 'À propos', icon: 'information-circle-outline' },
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
  const camera = useRef<CameraRef>(null);
  const [zoom, setZoom] = useState(START_ZOOM);
  const [viewBounds, setViewBounds] = useState<LngLatBounds>(START_BOUNDS);
  const [selected, setSelected] = useState<Parcel | null>(null);
  const [owned, setOwned] = useState<string[]>([]);
  // Pas encore de revenus : l'argent reste à 0 pour l'instant.
  const [money] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const zoomedOut = zoom < GRID_MIN_ZOOM;
  const grid = useMemo(() => gridAround(viewBounds), [viewBounds]);
  const ownedShapes = useMemo(() => parcelsToGeoJSON(owned.map(parcelFromId)), [owned]);
  const selectedShape = useMemo(() => parcelsToGeoJSON(selected ? [selected] : []), [selected]);

  const onRegionDidChange = useCallback((e: NativeSyntheticEvent<ViewStateChangeEvent>) => {
    setZoom(e.nativeEvent.zoom);
    setViewBounds(e.nativeEvent.bounds);
  }, []);

  const onMapPress = useCallback(
    (e: NativeSyntheticEvent<PressEvent>) => {
      const point = e.nativeEvent.lngLat;
      // Trop dézoomé : on rapproche la carte de l'endroit touché au lieu de sélectionner.
      if (zoomedOut) {
        if (!isNearFrance(point[0], point[1])) return;
        camera.current?.easeTo({ center: point, zoom: START_ZOOM, duration: 600 });
        return;
      }
      const parcel = parcelAt(point);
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
      <TopBar money={money} topInset={insets.top} onMenu={() => setMenuOpen(true)} />
      <View style={styles.mapWrap}>
        <Map
          style={StyleSheet.absoluteFill}
          mapStyle={MAP_STYLE_URL}
          touchRotate={false}
          touchPitch={false}
          compass={false}
          logo={false}
          onRegionDidChange={onRegionDidChange}
          onPress={onMapPress}
        >
          <Camera
            ref={camera}
            initialViewState={{ center: PARIS_CENTER, zoom: START_ZOOM }}
            minZoom={4.5}
            maxZoom={19}
            maxBounds={FRANCE_CAMERA_BOUNDS}
          />

          <GeoJSONSource id="grid" data={grid}>
            <Layer
              type="line"
              id="grid-lines"
              minzoom={GRID_MIN_ZOOM}
              paint={{ 'line-color': colors.grid, 'line-width': 1 }}
            />
          </GeoJSONSource>

          {/* Voile gris hors de France (il recouvre aussi la grille qui déborde). */}
          <GeoJSONSource id="outside-france" data={OUTSIDE_FRANCE_MASK}>
            <Layer type="fill" id="outside-france-fill" paint={{ 'fill-color': '#DEDAD0', 'fill-opacity': 0.75 }} />
          </GeoJSONSource>
          <GeoJSONSource id="france-border" data={FRANCE_BORDER}>
            <Layer
              type="line"
              id="france-border-line"
              paint={{ 'line-color': colors.accentDark, 'line-width': 1.5, 'line-opacity': 0.6 }}
            />
          </GeoJSONSource>

          <GeoJSONSource id="owned" data={ownedShapes}>
            <Layer type="fill" id="owned-fill" paint={{ 'fill-color': colors.accent, 'fill-opacity': 0.5 }} />
            <Layer type="line" id="owned-line" paint={{ 'line-color': colors.accentDark, 'line-width': 2 }} />
          </GeoJSONSource>

          <GeoJSONSource id="selected" data={selectedShape}>
            <Layer type="fill" id="selected-fill" paint={{ 'fill-color': colors.accent, 'fill-opacity': 0.25 }} />
            <Layer type="line" id="selected-line" paint={{ 'line-color': colors.accent, 'line-width': 3 }} />
          </GeoJSONSource>

          {selected && <BuyBubble key={selected.id} lngLat={parcelTop(selected)} onBuy={onBuy} />}
        </Map>

        {zoomedOut && (
          <View style={[styles.hint, { top: 12 }]} pointerEvents="none">
            <Text style={styles.hintText}>Zoome pour voir les parcelles</Text>
          </View>
        )}
      </View>

      <BottomBar buttons={BUTTONS} active="map" bottomInset={insets.bottom} onPress={() => {}} />

      <DropdownMenu
        visible={menuOpen}
        top={insets.top + TOP_BAR_HEIGHT - 4}
        items={MENU_ITEMS}
        onSelect={() => {}}
        onClose={() => setMenuOpen(false)}
      />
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
