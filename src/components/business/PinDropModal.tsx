/** PinDropModal — shared by the business editor and the create flow's Step2Other.
 * Brief 199: the map is built from a callback-ref container (the layer mounts
 * after the first effect run) and drawn in the dark canon.
 * Brief 200: a full-screen layer portalled to body, above the edit sheets. */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { createPortal } from 'react-dom';
import { Search, Loader2, X, Target } from 'lucide-react';
import './pin-drop.css';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { AddressValue } from './AddressAutocomplete';
import { AppLog } from '@/lib/logger';
import { applyClbhouzMapStyle, MAP_CONFIG } from '@/config/maps';

// Route through shared MAP_CONFIG so the workerClass override in maps.ts
// is installed before this modal constructs a map.
const MAPBOX_TOKEN = MAP_CONFIG.TOKEN;

interface PinDropModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (value: AddressValue) => void;
  initialCenter?: { lat: number; lng: number };
  initialZoom?: number;
}

export const PinDropModal: React.FC<PinDropModalProps> = ({
  open,
  onOpenChange,
  onConfirm,
  initialCenter,
  initialZoom = 14,
}) => {
  // Brief 199 §2: Radix mounts the dialog content in a portal after this
  // component's first effect run, so the container is held in state via a
  // callback ref and the map is built once it exists.
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const startRef = useRef({ initialCenter, initialZoom });
  startRef.current = { initialCenter, initialZoom };
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [pinPosition, setPinPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [reverseGeocodeResult, setReverseGeocodeResult] = useState<string | null>(null);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!open || !container || map.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    
    const { initialCenter: start, initialZoom: zoom } = startRef.current;
    const center = start || { lat: 51.5074, lng: -0.1278 }; // Default to London
    
    const built = new mapboxgl.Map({
      container,
      style: MAP_CONFIG.STYLE_URL,
      center: [center.lng, center.lat],
      zoom,
    });
    map.current = built;

    built.on('style.load', () => {
      applyClbhouzMapStyle(built);
    });
    // Measure once the map has loaded, after the layer has its final size.
    built.once('load', () => built.resize());

    built.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Create draggable marker
    marker.current = new mapboxgl.Marker({
      color: A.INK,
      draggable: true,
    })
      .setLngLat([center.lng, center.lat])
      .addTo(built);

    setPinPosition(center);

    // Handle marker drag
    marker.current.on('dragend', () => {
      const lngLat = marker.current?.getLngLat();
      if (lngLat) {
        setPinPosition({ lat: lngLat.lat, lng: lngLat.lng });
        reverseGeocode(lngLat.lat, lngLat.lng);
      }
    });

    // Handle map click to move marker
    built.on('click', (e) => {
      const { lat, lng } = e.lngLat;
      marker.current?.setLngLat([lng, lat]);
      setPinPosition({ lat, lng });
      reverseGeocode(lat, lng);
    });

    // Initial reverse geocode
    reverseGeocode(center.lat, center.lng);

    return () => {
      built.remove();
      map.current = null;
      marker.current = null;
    };
  }, [open, container]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reverse geocode position to get address label
  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    setIsReverseGeocoding(true);
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&types=address,poi,place`
      );
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        setReverseGeocodeResult(data.features[0].place_name);
      } else {
        setReverseGeocodeResult(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      }
    } catch (err) {
      AppLog.error('[PinDropModal]', 'Reverse geocode error:', err);
      setReverseGeocodeResult(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    } finally {
      setIsReverseGeocoding(false);
    }
  }, []);

  // Search and fly to location
  const handleSearch = async () => {
    if (!searchQuery.trim() || !map.current) return;

    setSearching(true);
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery)}.json?access_token=${MAPBOX_TOKEN}&limit=1`
      );
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const [lng, lat] = data.features[0].center;
        map.current.flyTo({ center: [lng, lat], zoom: 16 });
        marker.current?.setLngLat([lng, lat]);
        setPinPosition({ lat, lng });
        setReverseGeocodeResult(data.features[0].place_name);
      }
    } catch (err) {
      AppLog.error('[PinDropModal]', 'Search error:', err);
    } finally {
      setSearching(false);
    }
  };

  // Handle confirm
  const handleConfirm = () => {
    if (!pinPosition) return;

    // Parse reverse geocode result for location components
    let city: string | undefined;
    let country: string | undefined;
    
    if (reverseGeocodeResult) {
      const parts = reverseGeocodeResult.split(', ');
      if (parts.length >= 2) {
        country = parts[parts.length - 1];
        city = parts.length >= 3 ? parts[parts.length - 3] : parts[0];
      }
    }

    const addressValue: AddressValue = {
      label: reverseGeocodeResult || 'Pinned location',
      city,
      country,
      lat: pinPosition.lat,
      lng: pinPosition.lng,
      precision: 'pin',
    };

    onConfirm(addressValue);
    onOpenChange(false);
  };

  // Center on current location
  const handleCenterOnMe = () => {
    if (!navigator.geolocation || !map.current) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        map.current?.flyTo({ center: [longitude, latitude], zoom: 16 });
        marker.current?.setLngLat([longitude, latitude]);
        setPinPosition({ lat: latitude, lng: longitude });
        reverseGeocode(latitude, longitude);
      },
      (err) => {
        AppLog.error('[PinDropModal]', 'Geolocation error:', err);
      }
    );
  };

  // Brief 200 §10: Escape cancels, as the dialog it replaces did.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onOpenChange(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  if (!open) return null;
  return createPortal(
    <div className="pind" role="dialog" aria-modal="true" aria-label="Drop a pin" data-testid="pin-drop-modal">
      <div className="pind-head">
        <h2 className="pind-title">Drop a pin</h2>
        <button type="button" className="pind-cancel" onClick={() => onOpenChange(false)}>Cancel</button>
      </div>
      <div className="pind-search">
        <label className="pind-field">
          <Search size={16} aria-hidden="true" />
          <input
            aria-label="Search for a place or postcode"
            placeholder="Search for a place or postcode"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          {searchQuery && (
            <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')}><X size={16} aria-hidden="true" /></button>
          )}
        </label>
        <button type="button" className="pind-go" onClick={handleSearch} disabled={searching || !searchQuery.trim()} style={WHITE_PILL}>
          {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
        </button>
      </div>
      <button type="button" className="pind-me" onClick={handleCenterOnMe}>
        <Target size={14} aria-hidden="true" />
        Use my current location
      </button>

      <div ref={setContainer} className="pind-map" data-testid="pin-drop-map" />

      <div className="pind-foot">
        <div>
          <b data-testid="pin-drop-address">{isReverseGeocoding ? 'Finding address...' : reverseGeocodeResult || 'Pinned location'}</b>
          <span>Drag the pin onto your door</span>
        </div>
        <button type="button" className="pind-use" onClick={handleConfirm} disabled={!pinPosition} style={WHITE_PILL}>
          Use this location
        </button>
      </div>
    </div>,
    document.body,
  );
};

// Brief 199 §2: the app's dark canon; no amber (reserved for the viewing member).
const WHITE_PILL = { background: A.INK, color: '#0A0A0C', borderRadius: 999, fontWeight: 600, border: 0 } as const;

export default PinDropModal;
