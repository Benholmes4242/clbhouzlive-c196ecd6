import { MAP_CONFIG } from '@/config/maps';

/** Brief 144: the one Mapbox static-image URL, shared by the Where it is card
 * and the expanded Location sheet. Width and height clamp to 1..1280, @2x. */
export function staticMapUrl(lat: number, lng: number, colorful: boolean, width: number, height: number, zoom: number = MAP_CONFIG.ZOOM.EXPANDED) {
  const style = colorful ? 'outdoors-v12' : 'dark-v11';
  const w = Math.max(1, Math.min(1280, Math.round(width)));
  const h = Math.max(1, Math.min(1280, Math.round(height)));
  return `https://api.mapbox.com/styles/v1/mapbox/${style}/static/${lng},${lat},${zoom}/${w}x${h}@2x?access_token=${encodeURIComponent(MAP_CONFIG.TOKEN)}`;
}
