// Contour de la France métropolitaine (Corse et îles côtières comprises).
// Source : Natural Earth 1:10m (domaine public), via le paquet world-atlas.

import type { LngLatBounds } from '@maplibre/maplibre-react-native';
import rings from './data/france.json';

type Ring = [number, number][];
const FRANCE_RINGS = rings as Ring[];

function ringBounds(ring: Ring) {
  let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
  for (const [lon, lat] of ring) {
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return { minLon, minLat, maxLon, maxLat };
}

const RING_BOUNDS = FRANCE_RINGS.map(ringBounds);

export const FRANCE_BBOX = RING_BOUNDS.reduce((a, b) => ({
  minLon: Math.min(a.minLon, b.minLon),
  minLat: Math.min(a.minLat, b.minLat),
  maxLon: Math.max(a.maxLon, b.maxLon),
  maxLat: Math.max(a.maxLat, b.maxLat),
}));

/** Zone dans laquelle on peut déplacer la carte : la France et une marge autour. */
export const FRANCE_CAMERA_BOUNDS: LngLatBounds = [-12, 38, 16, 54];

/** Test « point dans polygone » classique (lancer de rayon). */
function inRing(lon: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function isInFrance(lon: number, lat: number): boolean {
  return FRANCE_RINGS.some((ring, i) => {
    const b = RING_BOUNDS[i];
    return lon >= b.minLon && lon <= b.maxLon && lat >= b.minLat && lat <= b.maxLat && inRing(lon, lat, ring);
  });
}

/** Tolérance autour du contour (≈ 800 m), car le tracé simplifié rogne parfois la côte. */
const TOLERANCE_DEG = 0.008;
const OFFSETS: [number, number][] = [
  [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1],
];

/** Vrai si le point est en France ou à moins de ~800 m du contour. */
export function isNearFrance(lon: number, lat: number): boolean {
  return OFFSETS.some(([dx, dy]) => isInFrance(lon + dx * TOLERANCE_DEG * 1.5, lat + dy * TOLERANCE_DEG));
}

/** Voile gris sur tout ce qui n'est pas la France : un grand rectangle percé de la forme du pays. */
export const OUTSIDE_FRANCE_MASK: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [
      [[-30, 25], [35, 25], [35, 65], [-30, 65], [-30, 25]],
      ...FRANCE_RINGS.map((ring) => [...ring].reverse()),
    ],
  },
};

/** La frontière, pour la dessiner. */
export const FRANCE_BORDER: GeoJSON.Feature<GeoJSON.MultiLineString> = {
  type: 'Feature',
  properties: {},
  geometry: { type: 'MultiLineString', coordinates: FRANCE_RINGS },
};
