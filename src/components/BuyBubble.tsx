import { ViewAnnotation, type LngLat } from '@maplibre/maplibre-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface Props {
  lngLat: LngLat;
  onBuy: () => void;
}

/** Bulle « Acheter » posée au-dessus de la parcelle sélectionnée. */
export default function BuyBubble({ lngLat, onBuy }: Props) {
  return (
    <ViewAnnotation id="buy-bubble" lngLat={lngLat} anchor="bottom" onPress={onBuy}>
      <View style={styles.wrap}>
        <View style={styles.bubble}>
          <Text style={styles.text}>Acheter</Text>
        </View>
        <View style={styles.arrow} />
      </View>
    </ViewAnnotation>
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
