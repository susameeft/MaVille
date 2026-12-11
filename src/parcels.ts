// Découpage de Paris en parcelles carrées d'environ 100 m de côté.
// Chaque parcelle est une case d'une grille fixe : sa position suffit à l'identifier.

import type { LngLat, LngLatBounds } from '@maplibre/maplibre-react-native';

/** Hauteur d'une parcelle en degrés de latitude (≈ 100 m). */
export const PARCEL_LAT = 0.0009;
/** Largeur d'une parcelle en degrés de longitude (≈ 100 m à la latitude de Paris). */
export const PARCEL_LON = 0.00137;

/** Rectangle qui englobe Paris (bois de Boulogne et de Vincennes compris). */
export const PARIS_BOUNDS = { minLat: 48.815, maxLat: 48.903, minLon: 2.224, maxLon: 2.47 };

/** Zone dans laquelle on peut déplacer la carte (Paris + une marge). */
export const CAMERA_BOUNDS: LngLatBounds = [2.15, 48.78, 2.55, 48.94];

export const PARIS_CENTER: LngLat = [2.3522, 48.8566];
export const START_ZOOM = 15;
/** En dessous de ce zoom, la grille est cachée et on ne peut pas choisir de parcelle. */
export const GRID_MIN_ZOOM = 14;

export interface Parcel {
  id: string;
  row: number;
  col: number;
}

export function isInParis([lon, lat]: LngLat): boolean {
  const b = PARIS_BOUNDS;
  return lat >= b.minLat && lat <= b.maxLat && lon >= b.minLon && lon <= b.maxLon;
}

export function parcelAt(point: LngLat): Parcel | null {
  if (!isInParis(point)) return null;
  const row = Math.floor(point[1] / PARCEL_LAT);
  const col = Math.floor(point[0] / PARCEL_LON);
  return { id: `${row}:${col}`, row, col };
}

export function parcelFromId(id: string): Parcel {
  const [row, col] = id.split(':').map(Number);
  return { id, row, col };
}

/** Milieu du bord nord : c'est là que la bulle « Acheter » vient se poser. */
export function parcelTop({ row, col }: Parcel): LngLat {
  return [(col + 0.5) * PARCEL_LON, (row + 1) * PARCEL_LAT];
}

function parcelPolygon({ id, row, col }: Parcel): GeoJSON.Feature<GeoJSON.Polygon> {
  const south = row * PARCEL_LAT;
  const north = (row + 1) * PARCEL_LAT;
  const west = col * PARCEL_LON;
  const east = (col + 1) * PARCEL_LON;
  return {
    type: 'Feature',
    id,
    properties: { id },
    geometry: {
      type: 'Polygon',
      coordinates: [[[west, south], [west, north], [east, north], [east, south], [west, south]]],
    },
  };
}

export function parcelsToGeoJSON(parcels: Parcel[]): GeoJSON.FeatureCollection<GeoJSON.Polygon> {
  return { type: 'FeatureCollection', features: parcels.map(parcelPolygon) };
}

/** Toutes les lignes de la grille sur Paris, calculées une seule fois. */
function buildGrid(): GeoJSON.Feature<GeoJSON.MultiLineString> {
  const b = PARIS_BOUNDS;
  const firstRow = Math.ceil(b.minLat / PARCEL_LAT);
  const lastRow = Math.floor(b.maxLat / PARCEL_LAT);
  const firstCol = Math.ceil(b.minLon / PARCEL_LON);
  const lastCol = Math.floor(b.maxLon / PARCEL_LON);
  const south = firstRow * PARCEL_LAT;
  const north = lastRow * PARCEL_LAT;
  const west = firstCol * PARCEL_LON;
  const east = lastCol * PARCEL_LON;

  const lines: GeoJSON.Position[][] = [];
  for (let r = firstRow; r <= lastRow; r++) lines.push([[west, r * PARCEL_LAT], [east, r * PARCEL_LAT]]);
  for (let c = firstCol; c <= lastCol; c++) lines.push([[c * PARCEL_LON, south], [c * PARCEL_LON, north]]);
  return { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: lines } };
}

export const GRID = buildGrid();
