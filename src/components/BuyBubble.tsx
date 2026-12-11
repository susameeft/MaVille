import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker, type LatLng } from 'react-native-maps';
import { colors } from '../theme';

interface Props {
  coordinate: LatLng;
  onBuy: () => void;
}

/** Bulle « Acheter » posée au-dessus de la parcelle sélectionnée. */
export default function BuyBubble({ coordinate, onBuy }: Props) {
  // Sur Android, le marqueur est figé en image : on le laisse se dessiner, puis on fige pour la fluidité.
  const [tracks, setTracks] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setTracks(false), 400);
    return () => clearTimeout(id);
  }, []);

  return (
    <Marker coordinate={coordinate} anchor={{ x: 0.5, y: 1 }} onPress={onBuy} tracksViewChanges={tracks}>
      <View style={styles.wrap}>
        <View style={styles.bubble}>
          <Text style={styles.text}>Acheter</Text>
        </View>
        <View style={styles.arrow} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingBottom: 2 },
  bubble: {
    backgroundColor: colors.accent,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  text: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
    marginTop: -1,
  },
});
