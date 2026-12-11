import type { MapStyleElement } from 'react-native-maps';

// Style de carte épuré : rues et noms visibles, sans commerces, icônes ni transports.
export const mapStyle: MapStyleElement[] = [
  { elementType: 'geometry', stylers: [{ color: '#F3EFE6' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#5E6158' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#F7F4EC' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ visibility: 'on' }, { color: '#D3E6BC' }] },
  { featureType: 'poi.park', elementType: 'labels.text', stylers: [{ visibility: 'on' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#F5DDA6' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#E2C17C' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#A8D2E8' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#4C7F99' }] },
];
