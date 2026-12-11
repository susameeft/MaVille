// Découpage de la France en parcelles carrées d'environ 100 m de côté.
// Chaque parcelle est une case d'une grille fixe : sa position suffit à l'identifier.

import type { LngLat, LngLatBounds } from '@maplibre/maplibre-react-native';
import { FRANCE_BBOX, isNearFrance } from './france';

/** Hauteur d'une parcelle en degrés de latitude (≈ 100 m). */
export const PARCEL_LAT = 0.0009;
/** Largeur d'une parcelle en degrés de longitude (≈ 100 m à la latitude de Paris). */
export const PARCEL_LON = 0.00137;

export const PARIS_CENTER: LngLat = [2.3522, 48.8566];
export const START_ZOOM = 15;
/** En dessous de ce zoom, la grille est cachée et on ne peut pas choisir de parcelle. */
export const GRID_MIN_ZOOM = 14;

/** Zone affichée au démarrage (environ), avant que la carte ne donne la vraie. */
export const START_BOUNDS: LngLatBounds = [2.33, 48.84, 2.375, 48.873];

export interface Parcel {
  id: string;
  row: number;
  col: number;
}

/** La parcelle sous un point, si ce point est en France. */
export function parcelAt([lon, lat]: LngLat): Parcel | null {
  if (!isNearFrance(lon, lat)) return null;
  const row = Math.floor(lat / PARCEL_LAT);
  const col = Math.floor(lon / PARCEL_LON);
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

const EMPTY_LINES: GeoJSON.Feature<GeoJSON.MultiLineString> = {
  type: 'Feature',
  properties: {},
  geometry: { type: 'MultiLineString', coordinates: [] },
};

/** Au-delà, on ne dessine rien (la grille n'est de toute façon visible qu'en zoomant). */
const MAX_LINES = 600;

/**
 * Lignes de la grille autour de la zone visible, avec une marge pour pouvoir
 * glisser la carte sans voir le bord. Le reste de la France n'est pas dessiné :
 * la grille est recalculée à chaque déplacement.
 */
export function gridAround([west, south, east, north]: LngLatBounds): GeoJSON.Feature<GeoJSON.MultiLineString> {
  const marginLon = (east - west) * 0.75;
  const marginLat = (north - south) * 0.75;
  const b = FRANCE_BBOX;
  const minLon = Math.max(west - marginLon, b.minLon);
  const maxLon = Math.min(east + marginLon, b.maxLon);
  const minLat = Math.max(south - marginLat, b.minLat);
  const maxLat = Math.min(north + marginLat, b.maxLat);
  if (minLon >= maxLon || minLat >= maxLat) return EMPTY_LINES;

  const firstRow = Math.ceil(minLat / PARCEL_LAT);
  const lastRow = Math.floor(maxLat / PARCEL_LAT);
  const firstCol = Math.ceil(minLon / PARCEL_LON);
  const lastCol = Math.floor(maxLon / PARCEL_LON);
  if (lastRow - firstRow + lastCol - firstCol > MAX_LINES) return EMPTY_LINES;

  const lines: GeoJSON.Position[][] = [];
  for (let r = firstRow; r <= lastRow; r++) lines.push([[minLon, r * PARCEL_LAT], [maxLon, r * PARCEL_LAT]]);
  for (let c = firstCol; c <= lastCol; c++) lines.push([[c * PARCEL_LON, minLat], [c * PARCEL_LON, maxLat]]);
  return { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: lines } };
}
