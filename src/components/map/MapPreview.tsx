import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Maximize2, MapPin } from 'lucide-react';
import { createGlassyMarkerElement } from './MapMarker';
import { applyClbhouzMapDeclutter, applyClbhouzMapStyle, MAP_CONFIG } from '@/config/maps';
import { AppLog } from '@/lib/logger';

interface MapPreviewProps {
  lat: number;
  lng: number;
  name?: string;
  height?: number;
  zoom?: number;
  markerColor?: string;
  showExpandButton?: boolean;
  onExpand?: () => void;
  interactive?: boolean;
  colorful?: boolean;
  locationText?: string;
  /** Brief 86 D2 (opt-in): reports 'loaded' on the map's load, 'failed' when
   *  the map cannot start or errors before it loads. Callers without it are unchanged. */
  onStatus?: (status: 'loaded' | 'failed') => void;
}

/**
 * Unified map preview component using Mapbox GL JS.
 * Used across Courses, Business profiles, and Edit pages.
 */
export const MapPreview: React.FC<MapPreviewProps> = ({
  lat,
  lng,
  name = 'Location',
  height = MAP_CONFIG.HEIGHT.PREVIEW,
  zoom = MAP_CONFIG.ZOOM.PREVIEW,
  markerColor,
  showExpandButton = true,
  onExpand,
  interactive = false,
  colorful = false,
  locationText,
  onStatus,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const mountedRef = useRef(true);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const [mapInitialized, setMapInitialized] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const statusRef = useRef(onStatus);
  statusRef.current = onStatus;
  const loadedRef = useRef(false);

  // Validate coordinates
  const hasValidCoords = Number.isFinite(lat) && Number.isFinite(lng);

  // mountedRef means "component is mounted" — owned by a mount-only effect,
  // never by the map effect's cleanup (which also runs on dep changes).
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!MAP_CONFIG.TOKEN) {
      AppLog.warn('[MapPreview]', 'VITE_MAPBOX_ACCESS_TOKEN not configured');
      statusRef.current?.('failed');
      return;
    }
    if (!hasValidCoords) return;
    if (!mapContainerRef.current) return;

    const initMap = () => {
      if (!mountedRef.current || !mapContainerRef.current) return;
      if (mapRef.current) return;

      mapboxgl.accessToken = MAP_CONFIG.TOKEN;

      let map: mapboxgl.Map;
      try {
        map = new mapboxgl.Map({
          container: mapContainerRef.current,
          style: colorful ? MAP_CONFIG.STYLE_URL_COLOUR : MAP_CONFIG.STYLE_URL,
          center: [lng, lat],
          zoom,
          interactive,
          attributionControl: false,
        });
      } catch (error) {
        AppLog.warn('[MapPreview]', 'map failed to start', error);
        statusRef.current?.('failed');
        return;
      }

      mapRef.current = map;
      map.on('error', () => {
        if (mountedRef.current && !loadedRef.current) statusRef.current?.('failed');
      });

      map.on('style.load', () => (colorful ? applyClbhouzMapDeclutter(map) : applyClbhouzMapStyle(map)));

      map.on('load', () => {
        if (mountedRef.current) {
          loadedRef.current = true;
          statusRef.current?.('loaded');
          setMapLoaded(true);
          map.resize();
        }
      });

      // Add glassy orange marker (xs size for previews)
      // Explicit colours are honoured; omitted callers retain their glass pin.
      const markerOptions = markerColor ? { color: markerColor } : { element: createGlassyMarkerElement('xs'), anchor: 'bottom' as const };
      markerRef.current = new mapboxgl.Marker(markerOptions)
        .setLngLat([lng, lat])
        .addTo(map);
    };

    // Use IntersectionObserver to lazy-load map
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && mountedRef.current) {
            setMapInitialized(true);
            setTimeout(initMap, 100);
          }
        });
      },
      { rootMargin: '50px' }
    );

    observerRef.current.observe(mapContainerRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [lat, lng, zoom, interactive, colorful, hasValidCoords, markerColor]);

  // Reset map when coordinates change
  useEffect(() => {
    if (mapRef.current && hasValidCoords) {
      mapRef.current.setCenter([lng, lat]);
      if (markerRef.current) {
        markerRef.current.setLngLat([lng, lat]);
      }
    }
  }, [lat, lng, hasValidCoords]);

  if (!hasValidCoords) {
    return null;
  }

  const handleClick = () => {
    if (onExpand) {
      onExpand();
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`relative w-full overflow-hidden ${onExpand ? 'cursor-pointer' : ''}`}
      style={{ height }}
    >
      <div ref={mapContainerRef} className={`w-full h-full bg-muted ${mapLoaded ? '' : 'animate-pulse'}`} aria-hidden="true" />
      {(locationText || (showExpandButton && onExpand)) && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      )}

      {showExpandButton && onExpand && (
        <button
          type="button"
          className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-white text-xs font-medium"
          style={{
            background: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
            borderRadius: '999px',
          }}
        >
          <Maximize2 className="h-3 w-3" />
          <span>Expand</span>
        </button>
      )}

      {locationText && (
        <div
          className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-white text-xs font-medium max-w-[calc(100%-24px)]"
          style={{
            background: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
            borderRadius: '999px',
          }}
        >
          <MapPin className="h-3 w-3 flex-shrink-0" />
          <span className="truncate">{locationText}</span>
        </div>
      )}
    </div>
  );
};

export default MapPreview;
