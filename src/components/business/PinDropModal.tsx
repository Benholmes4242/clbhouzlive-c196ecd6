/** PinDropModal — shared by the business editor and the create flow's Step2Other.
 * Brief 199: the map is built from a callback-ref container (Radix mounts the
 * dialog content after the first effect run) and drawn in the dark canon. */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Search, Loader2, X, Target } from 'lucide-react';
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
    // The dialog animates in, so measure once the map has loaded.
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[85vh] flex flex-col p-0 gap-0 overflow-hidden" style={PANEL} data-testid="pin-drop-modal">
        <DialogHeader className="px-4 py-3 flex-shrink-0 flex-row items-center justify-between space-y-0 gap-3" style={{ borderBottom: `1px solid ${HAIR}` }}>
          <DialogTitle style={{ fontSize: 17, fontWeight: 600, color: A.INK, lineHeight: 1.3, margin: 0 }}>Drop a pin on the map</DialogTitle>
          <button type="button" onClick={() => onOpenChange(false)} style={{ fontSize: 14, fontWeight: 600, color: A.INK, background: 'none', border: 0, padding: 0 }}>
            Cancel
          </button>
        </DialogHeader>

        {/* Search bar */}
        <div className="px-4 py-3 flex-shrink-0" style={{ borderBottom: `1px solid ${HAIR}` }}>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: MUTE }} />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search for a location..."
                className="pl-9 pr-9 h-10"
                style={{ background: '#1E1E23', border: `1px solid ${HAIR}`, borderRadius: 12, fontSize: 15, color: A.INK }}
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="h-4 w-4" style={{ color: MUTE }} />
                </button>
              )}
            </div>
            <Button onClick={handleSearch} disabled={searching || !searchQuery.trim()} style={WHITE_PILL}>
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
            </Button>
          </div>
          <button
            type="button"
            onClick={handleCenterOnMe}
            className="mt-2 flex items-center gap-1"
            style={{ fontSize: 13, fontWeight: 600, color: MUTE, background: 'none', border: 0, padding: 0 }}
          >
            <Target className="h-3 w-3" />
            Use my current location
          </button>
        </div>

        {/* Map container */}
        <div ref={setContainer} className="flex-1 min-h-0" data-testid="pin-drop-map" />

        {/* Footer */}
        <div className="px-4 py-3 flex-shrink-0" style={{ borderTop: `1px solid ${HAIR}`, background: PANEL.background }}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2" style={{ fontSize: 13.5, color: MUTE }}>
                <MapPin className="h-4 w-4 flex-shrink-0" style={{ color: MUTE }} />
                {isReverseGeocoding ? (
                  <span>Finding address...</span>
                ) : (
                  <span className="truncate">{reverseGeocodeResult || 'Drag the pin to your location'}</span>
                )}
              </div>
            </div>
            <Button onClick={handleConfirm} disabled={!pinPosition} style={WHITE_PILL}>
              Use this location
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Brief 199 §2: the app's dark canon; no amber (reserved for the viewing member).
const HAIR = 'rgba(255,255,255,.08)';
const MUTE = 'rgba(248,250,252,.62)';
const PANEL = { background: '#0A0A0C', border: `1px solid ${HAIR}`, borderRadius: 24, color: A.INK } as const;
const WHITE_PILL = { background: A.INK, color: '#0A0A0C', borderRadius: 999, fontWeight: 600, border: 0 } as const;

export default PinDropModal;
