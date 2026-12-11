// Découpage de Paris en parcelles carrées d'environ 100 m de côté.
// Chaque parcelle est une case d'une grille fixe : sa position suffit à l'identifier.

import type { LatLng, Region } from 'react-native-maps';

/** Hauteur d'une parcelle en degrés de latitude (≈ 100 m). */
export const PARCEL_LAT = 0.0009;
/** Largeur d'une parcelle en degrés de longitude (≈ 100 m à la latitude de Paris). */
export const PARCEL_LON = 0.00137;

/** Rectangle qui englobe Paris (bois de Boulogne et de Vincennes compris). */
export const PARIS_BOUNDS = { minLat: 48.815, maxLat: 48.903, minLon: 2.224, maxLon: 2.47 };

export const PARIS_CENTER: Region = {
  latitude: 48.8566,
  longitude: 2.3522,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

/** Au-delà de ce niveau de dézoom, on cache la grille (trop de cases à l'écran). */
export const MAX_GRID_LAT_DELTA = 0.025;

export interface Parcel {
  id: string;
  row: number;
  col: number;
}

export function isInParis({ latitude, longitude }: LatLng): boolean {
  const b = PARIS_BOUNDS;
  return latitude >= b.minLat && latitude <= b.maxLat && longitude >= b.minLon && longitude <= b.maxLon;
}

export function parcelAt(coord: LatLng): Parcel | null {
  if (!isInParis(coord)) return null;
  const row = Math.floor(coord.latitude / PARCEL_LAT);
  const col = Math.floor(coord.longitude / PARCEL_LON);
  return { id: `${row}:${col}`, row, col };
}

export function parcelFromId(id: string): Parcel {
  const [row, col] = id.split(':').map(Number);
  return { id, row, col };
}

/** Les 4 coins de la parcelle, pour la dessiner. */
export function parcelCorners({ row, col }: Parcel): LatLng[] {
  const south = row * PARCEL_LAT;
  const north = (row + 1) * PARCEL_LAT;
  const west = col * PARCEL_LON;
  const east = (col + 1) * PARCEL_LON;
  return [
    { latitude: south, longitude: west },
    { latitude: north, longitude: west },
    { latitude: north, longitude: east },
    { latitude: south, longitude: east },
  ];
}

/** Milieu du bord nord : c'est là que la bulle « Acheter » vient se poser. */
export function parcelTop({ row, col }: Parcel): LatLng {
  return { latitude: (row + 1) * PARCEL_LAT, longitude: (col + 0.5) * PARCEL_LON };
}

export interface GridLine {
  key: string;
  coordinates: LatLng[];
}

/**
 * Lignes de la grille autour de la zone visible (avec une marge pour pouvoir
 * glisser la carte sans voir le bord), limitées à Paris.
 */
export function gridLines(region: Region): GridLine[] {
  if (region.latitudeDelta > MAX_GRID_LAT_DELTA) return [];
  const b = PARIS_BOUNDS;
  const minLat = Math.max(region.latitude - region.latitudeDelta, b.minLat);
  const maxLat = Math.min(region.latitude + region.latitudeDelta, b.maxLat);
  const minLon = Math.max(region.longitude - region.longitudeDelta, b.minLon);
  const maxLon = Math.min(region.longitude + region.longitudeDelta, b.maxLon);
  if (minLat >= maxLat || minLon >= maxLon) return [];

  const firstRow = Math.ceil(minLat / PARCEL_LAT);
  const lastRow = Math.floor(maxLat / PARCEL_LAT);
  const firstCol = Math.ceil(minLon / PARCEL_LON);
  const lastCol = Math.floor(maxLon / PARCEL_LON);
  const top = lastRow * PARCEL_LAT;
  const bottom = firstRow * PARCEL_LAT;
  const left = firstCol * PARCEL_LON;
  const right = lastCol * PARCEL_LON;

  const lines: GridLine[] = [];
  for (let r = firstRow; r <= lastRow; r++) {
    const lat = r * PARCEL_LAT;
    lines.push({ key: `r${r}`, coordinates: [{ latitude: lat, longitude: left }, { latitude: lat, longitude: right }] });
  }
  for (let c = firstCol; c <= lastCol; c++) {
    const lon = c * PARCEL_LON;
    lines.push({ key: `c${c}`, coordinates: [{ latitude: bottom, longitude: lon }, { latitude: top, longitude: lon }] });
  }
  return lines;
}
