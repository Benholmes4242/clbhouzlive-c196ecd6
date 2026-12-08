import { SHEET_CANVAS, SHEET_CARD, SHEET_CARD_EDGE, SHEET_EDGE, SHEET_FIELD } from '@/lib/tokens/surfaces';
import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { LoaderCircle, X } from 'lucide-react';
import { useSwipeable } from 'react-swipeable';
import { createGlassyMarkerElement, MapMarkerSVG } from './MapMarker';
import { applyClbhouzMapDeclutter, applyClbhouzMapStyle, MAP_CONFIG } from '@/config/maps';
import { MEMBER_PANEL } from '@/lib/tokens/surfaces';
import { openMapsUrl } from '@/utils/median/openMapsUrl';
import { getActorRouteByType } from '@/types/actor';
import { analyticsEvents } from '@/utils/analyticsEvents';

export interface MapExpandedViewNearbyPin {
  id: string;
  name: string;
  slug: string | null;
  lat: number;
  lng: number;
  category: string;
}

interface MapExpandedViewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lat: number;
  lng: number;
  name: string;
  locationText?: string;
  colorful?: boolean;
  nearby?: MapExpandedViewNearbyPin[];
  /** Course pages supply these for Analytics and the never-blank photo state. */
  courseId?: string;
  heroPhoto?: string | null;
}

type ExpandedMapState = 'loading' | 'loaded' | 'static';
type ExpandedMapFallbackReason = 'timeout' | 'webgl' | 'error';

export const MAP_EXPANDED_LOAD_TIMEOUT_MS = 6000;

function staticMapUrl(lat: number, lng: number, colorful: boolean, width: number, height: number) {
  const style = colorful ? 'outdoors-v12' : 'dark-v11';
  const w = Math.max(1, Math.min(1280, Math.round(width)));
  const h = Math.max(1, Math.min(1280, Math.round(height)));
  return `https://api.mapbox.com/styles/v1/mapbox/${style}/static/${lng},${lat},${MAP_CONFIG.ZOOM.EXPANDED}/${w}x${h}@2x?access_token=${encodeURIComponent(MAP_CONFIG.TOKEN)}`;
}

/**
 * Expanded bottom-sheet map for the course detail location card.
 * The sheet animation owns the initial geometry: ResizeObserver creates the
 * live map only at a real size, then keeps its canvas matched to the sheet.
 * A loading photo, then a static Mapbox image, means no failure leaves a hole.
 */
export const MapExpandedView: React.FC<MapExpandedViewProps> = ({
  open,
  onOpenChange,
  lat,
  lng,
  name,
  locationText,
  colorful = false,
  nearby,
  courseId,
  heroPhoto = null,
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const primaryMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const secondaryMarkersRef = useRef<mapboxgl.Marker[]>([]);
  const stateRef = useRef<ExpandedMapState>('loading');
  const trackedRef = useRef(false);
  const openedAtRef = useRef(0);
  const [state, setState] = useState<ExpandedMapState>('loading');
  const [mapVersion, setMapVersion] = useState(0);
  const [staticSize, setStaticSize] = useState<{ width: number; height: number } | null>(null);

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const swipeHandlers = useSwipeable({
    onSwipedDown: () => onOpenChange(false),
    preventScrollOnSwipe: false,
    trackMouse: false,
  });

  const appleMapsUrl = `https://maps.apple.com/?q=${encodeURIComponent(name)}&ll=${lat},${lng}`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let fallbackTimer: number | null = null;
    stateRef.current = 'loading';
    trackedRef.current = false;
    openedAtRef.current = performance.now();
    setState('loading');
    setStaticSize(null);

    const clearFallbackTimer = () => {
      if (fallbackTimer != null) window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    };

    const removeLiveMap = () => {
      primaryMarkerRef.current?.remove();
      primaryMarkerRef.current = null;
      secondaryMarkersRef.current.forEach((marker) => marker.remove());
      secondaryMarkersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };

    const trackOnce = (status: 'loaded' | 'static', reason: ExpandedMapFallbackReason | null) => {
      if (trackedRef.current) return;
      trackedRef.current = true;
      void analyticsEvents.track('map_expanded_status', {
        course_id: courseId ?? null,
        status,
        reason,
        ms: Math.max(0, Math.round(performance.now() - openedAtRef.current)),
      });
    };

    const showStatic = (reason: ExpandedMapFallbackReason) => {
      if (cancelled || stateRef.current === 'static') return;
      stateRef.current = 'static';
      clearFallbackTimer();
      removeLiveMap();
      setState('static');
      trackOnce('static', reason);
    };

    if (!container) return () => { cancelled = true; };

    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      const width = rect?.width ?? 0;
      const height = rect?.height ?? 0;
      if (cancelled || width <= 0 || height <= 0) return;

      setStaticSize((previous) => (
        previous?.width === width && previous.height === height ? previous : { width, height }
      ));

      if (mapRef.current) {
        mapRef.current.resize();
        return;
      }
      if (stateRef.current === 'static') return;

      if (!MAP_CONFIG.TOKEN || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        showStatic('error');
        return;
      }

      mapboxgl.accessToken = MAP_CONFIG.TOKEN;
      let map: mapboxgl.Map;
      try {
        map = new mapboxgl.Map({
          container,
          style: colorful ? MAP_CONFIG.STYLE_URL_COLOUR : MAP_CONFIG.STYLE_URL,
          center: [lng, lat],
          zoom: MAP_CONFIG.ZOOM.EXPANDED,
          interactive: true,
          maxZoom: MAP_CONFIG.ZOOM.MAX,
          minZoom: MAP_CONFIG.ZOOM.MIN,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        showStatic(/webgl/i.test(message) ? 'webgl' : 'error');
        return;
      }

      mapRef.current = map;
      setMapVersion((version) => version + 1);
      map.on('style.load', () => (colorful ? applyClbhouzMapDeclutter(map) : applyClbhouzMapStyle(map)));
      map.addControl(new mapboxgl.NavigationControl({ visualizePitch: false }), 'top-right');
      primaryMarkerRef.current = new mapboxgl.Marker({ element: createGlassyMarkerElement('sm'), anchor: 'bottom' })
        .setLngLat([lng, lat])
        .addTo(map);

      map.on('load', () => {
        if (cancelled || stateRef.current === 'static') return;
        stateRef.current = 'loaded';
        clearFallbackTimer();
        map.resize();
        setState('loaded');
        trackOnce('loaded', null);
      });
      map.on('error', (event) => {
        const message = (event as { error?: { message?: string } })?.error?.message ?? '';
        showStatic(/webgl/i.test(message) ? 'webgl' : 'error');
      });
      map.on('webglcontextlost', () => showStatic('webgl'));

      fallbackTimer = window.setTimeout(() => showStatic('timeout'), MAP_EXPANDED_LOAD_TIMEOUT_MS);
    });

    observer.observe(container);
    return () => {
      cancelled = true;
      observer.disconnect();
      clearFallbackTimer();
      removeLiveMap();
    };
  }, [open, container, lat, lng, colorful, courseId]);

  // Nearby pins follow the live map only; the static fallback keeps the course pin.
  useEffect(() => {
    if (!open || state === 'static') return;
    const map = mapRef.current;
    if (!map) return;
    const pins = nearby ?? [];
    secondaryMarkersRef.current.forEach((marker) => marker.remove());
    secondaryMarkersRef.current = [];
    pins.forEach((pin) => {
      if (!Number.isFinite(pin.lat) || !Number.isFinite(pin.lng)) return;
      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', pin.name);
      el.title = pin.name;
      el.style.cssText =
        'width:12px;height:12px;padding:0;border-radius:9999px;background:#0F172A;' +
        'border:2px solid #FFFFFF;box-shadow:0 1px 3px rgba(15,23,42,0.35);' +
        'cursor:pointer;display:block;';
      el.addEventListener('click', (event) => {
        event.stopPropagation();
        const route = getActorRouteByType('business', pin.id, pin.slug);
        onOpenChange(false);
        navigate(route);
      });
      const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat([pin.lng, pin.lat])
        .addTo(map);
      secondaryMarkersRef.current.push(marker);
    });
    return () => {
      secondaryMarkersRef.current.forEach((marker) => marker.remove());
      secondaryMarkersRef.current = [];
    };
  }, [open, mapVersion, state, nearby, navigate, onOpenChange]);

  const destinations = isIOS
    ? [
        { key: 'apple', label: t('map.openAppleMaps'), url: appleMapsUrl },
        { key: 'google', label: t('map.openGoogleMaps'), url: googleMapsUrl },
      ]
    : [
        { key: 'google', label: t('map.openGoogleMaps'), url: googleMapsUrl },
        { key: 'apple', label: t('map.openAppleMaps'), url: appleMapsUrl },
      ];

  const photoStyle = heroPhoto
    ? { backgroundImage: `url("${heroPhoto}")` }
    : undefined;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="h-[75dvh] p-0 !rounded-t-2xl overflow-hidden flex flex-col immersive-map-sheet expanded-map-glass-controls"
        style={{ background: SHEET_CANVAS }}
        hideCloseButton
      >
        <div className="flex-none flex justify-center pt-2.5 pb-1">
          <div style={{ width: 38, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.20)' }} aria-hidden="true" />
        </div>

        <div
          {...swipeHandlers}
          className="flex-none flex items-start justify-between gap-3"
          style={{ padding: '6px 16px 12px' }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.66)' }}>
              {t('map.kicker')}
            </div>
            <div style={{ fontSize: 17, fontWeight: 700, color: '#F8FAFC', marginTop: 3, letterSpacing: '-0.01em' }}>
              {name}
            </div>
            {locationText && (
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.66)', marginTop: 2 }}>{locationText}</div>
            )}
          </div>
          <button
            type="button"
            data-map-expanded-close
            onClick={() => onOpenChange(false)}
            aria-label={t('map.close')}
            className="flex-none"
            style={{ border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.66)', cursor: 'pointer', padding: 0, lineHeight: 1 }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 relative" data-map-expanded-stage>
          <div
            ref={setContainer}
            className="absolute inset-0"
            style={{ position: 'absolute', inset: 0 }}
            data-map-expanded-canvas
          />
          {state === 'loading' ? (
            <div className="absolute inset-0 overflow-hidden" data-map-expanded-loading>
              <div
                className="absolute inset-0"
                style={{ background: '#141418 center / cover no-repeat', filter: 'brightness(.55)', ...photoStyle }}
                aria-hidden="true"
              />
              <LoaderCircle
                className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 animate-spin"
                color="#F8FAFC"
                role="status"
                aria-label="Loading map"
                data-map-expanded-spinner
              />
            </div>
          ) : null}
          {state === 'static' ? (
            <div className="absolute inset-0 overflow-hidden" data-map-expanded-static>
              <div
                className="absolute inset-0"
                style={{ background: '#141418 center / cover no-repeat', filter: 'brightness(.55)', ...photoStyle }}
                aria-hidden="true"
              />
              {staticSize && MAP_CONFIG.TOKEN ? (
                <img
                  className="absolute inset-0 h-full w-full object-cover"
                  src={staticMapUrl(lat, lng, colorful, staticSize.width, staticSize.height)}
                  alt={`Map of ${name}`}
                  data-map-expanded-static-image
                />
              ) : null}
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full"
                data-map-expanded-static-pin
                aria-hidden="true"
              >
                <MapMarkerSVG size="sm" />
              </div>
            </div>
          ) : null}
        </div>

        <div
          className="flex-none"
          style={{
            borderTop: '1px solid rgba(255,255,255,0.10)',
            paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          }}
        >
          {destinations.map((destination, index) => (
            <button
              key={destination.key}
              type="button"
              data-map-destination={destination.key}
              onClick={() => openMapsUrl(destination.url)}
              className="w-full flex items-center justify-between text-left"
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                padding: '15px 16px',
                borderBottom: index === destinations.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.10)',
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 700, color: '#F8FAFC' }}>{destination.label}</span>
              <span
                aria-hidden="true"
                style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.13em', color: 'rgba(255,255,255,0.66)' }}
              >
                {'\u2197'}
              </span>
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MapExpandedView;
