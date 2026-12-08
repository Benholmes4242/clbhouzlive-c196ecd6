/**
 * BRIEF_COURSE_TAB_REBUILD §3.9 — WHERE IT IS; Brief 86 D2 — GETTING THERE.
 *
 * One ov48 card: the map (170px), then a footer with a pin, the place and a
 * small Directions button. The place is "{county}, {nation}" from placeText
 * (never the data's grouping, e.g. "Britain & Ireland").
 *
 * THE MAP NEVER SHOWS EMPTY: while coordinates resolve, while tiles load, and
 * after a failure or MAP_TIMEOUT_MS, the course hero photo shows dimmed
 * (brightness .55) behind the pin. MapPreview reports its status through the
 * opt-in onStatus prop. Taps (map and Directions) open the same expanded map
 * LocationMapCard opened; LocationMapCard itself is untouched on disk.
 *
 * No coordinates at all — one plain sentence, as before.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Navigation } from 'lucide-react';

import { MapPreview } from '@/components/map/MapPreview';
import { MapExpandedView } from '@/components/map/MapExpandedView';
import { A, SANS } from '@/features/courses/components/holes/analytical/tokens';
import { Head86, Section86 } from './lower86Bits';
import { openExternalUrl } from '@/utils/median/openExternalUrl';

export interface NearbyPin {
  id: string;
  name: string;
  slug: string;
  lat: number;
  lng: number;
  category: string;
}

/** After this long without a loaded map, the photo fallback stays for good. */
export const MAP_TIMEOUT_MS = 8000;

interface WhereItIsProps {
  courseId?: string;
  courseName: string;
  /** Brief 86: "{county}, {nation}" (placeText), never the grouping. */
  locationText: string;
  coords: { lat: number; lng: number } | null;
  coordsLoading: boolean;
  nearby: NearbyPin[];
  /** True when coords came from the club geocoding fallback (OpenStreetMap data), not the course row. */
  osmAttribution?: boolean;
  /** The course hero photo, used dimmed while the map loads or after it fails. */
  heroPhoto?: string | null;
}

type MapState = 'loading' | 'loaded' | 'failed';

const WhereItIs: React.FC<WhereItIsProps> = ({
  courseId,
  courseName,
  locationText,
  coords,
  coordsLoading,
  nearby,
  osmAttribution = false,
  heroPhoto = null,
}) => {
  const { t } = useTranslation('courses');
  const [state, setState] = React.useState<MapState>('loading');
  const [expanded, setExpanded] = React.useState(false);
  const lat = coords?.lat;
  const lng = coords?.lng;

  React.useEffect(() => {
    if (expanded) return;
    setState('loading');
    if (lat == null || lng == null) return;
    const timer = window.setTimeout(() => setState((s) => (s === 'loaded' ? s : 'failed')), MAP_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [lat, lng, expanded]);

  const onStatus = React.useCallback((s: 'loaded' | 'failed') => {
    setState((prev) => (prev === 'failed' && s === 'loaded' ? prev : s));
  }, []);

  const head = (
    <Head86
      kicker={t('courseDetail.where86.kicker', { defaultValue: 'Getting there' })}
      title={t('courseDetail.sections.whereItIs', { defaultValue: 'Where it is' })}
    />
  );

  // eslint-disable-next-line settled/no-not-loading-empty-check -- coordsLoading comes from a plain geocode hook, not a gated React Query.
  if (!coords && !coordsLoading) {
    /* Brief 87 S14 — no coordinates: no map panel; the card is the footer row,
       and Directions searches by name. */
    const q = encodeURIComponent([courseName, locationText].filter(Boolean).join(', '));
    return (
      <Section86 testId="where">
        {head}
        <div className="cp86-map" data-where-card data-where-nocoords>
          <div className="cp86-mapf">
            <MapPin size={16} strokeWidth={2} color="rgba(248,250,252,0.7)" style={{ flexShrink: 0 }} aria-hidden="true" />
            <div className="cp86-place" data-where-place>{locationText}</div>
            <button type="button" className="cp86-dir" onClick={() => openExternalUrl(`https://www.google.com/maps/search/?api=1&query=${q}`, 'external')} data-where-directions>
              <Navigation size={13} strokeWidth={2.2} aria-hidden="true" />
              {t('courseDetail.where86.directions', { defaultValue: 'Directions' })}
            </button>
          </div>
        </div>
      </Section86>
    );
  }

  // Only one WebGL map stays alive: opening the sheet releases the preview,
  // and the course photo fills its card until the preview loads again on close.
  const showFallback = !coords || expanded || state !== 'loaded';
  const open = () => { if (coords) setExpanded(true); };

  return (
    <Section86 testId="where">
      {head}
      <div className="cp86-map" data-where-card>
        <div
          className="cp86-mp"
          role="button"
          tabIndex={0}
          aria-label={`Expand map for ${courseName}`}
          onClick={open}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
          }}
        >
          {coords && state !== 'failed' && !expanded ? (
            <MapPreview lat={coords.lat} lng={coords.lng} name={courseName} height={170} showExpandButton={false} colorful onStatus={onStatus} />
          ) : null}
          {showFallback ? (
            <>
              <div
                className="cp86-fallback"
                data-where-fallback={state}
                style={heroPhoto ? { backgroundImage: `url("${heroPhoto}")` } : undefined}
                aria-hidden="true"
              />
              <MapPin className="cp86-pin" size={28} strokeWidth={2.2} aria-hidden="true" />
            </>
          ) : null}
        </div>
        <div className="cp86-mapf">
          <MapPin size={16} strokeWidth={2} color="rgba(248,250,252,0.7)" style={{ flexShrink: 0 }} aria-hidden="true" />
          <div className="cp86-place" data-where-place>{locationText}</div>
          <button type="button" className="cp86-dir" onClick={open} data-where-directions>
            <Navigation size={13} strokeWidth={2.2} aria-hidden="true" />
            {t('courseDetail.where86.directions', { defaultValue: 'Directions' })}
          </button>
        </div>
      </div>
      {coords && osmAttribution ? (
        <div data-testid="osm-attribution" style={{ margin: '6px 20px 0', fontSize: 9.5, fontWeight: 400, color: A.FAINT, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Locations © OpenStreetMap contributors</div>
      ) : null}
      {coords ? (
        <MapExpandedView
          open={expanded}
          onOpenChange={setExpanded}
          lat={coords.lat}
          lng={coords.lng}
          name={courseName}
          locationText={locationText}
          colorful
          nearby={nearby}
          courseId={courseId}
          heroPhoto={heroPhoto}
        />
      ) : null}
    </Section86>
  );
};

export default WhereItIs;
