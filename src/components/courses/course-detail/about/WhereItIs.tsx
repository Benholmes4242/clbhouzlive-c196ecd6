/**
 * BRIEF_COURSE_TAB_REBUILD §3.9 — WHERE IT IS; Brief 86 D2 — GETTING THERE.
 *
 * One ov48 card: the map (170px), then a footer with a pin, the place and a
 * small Directions button. The place is "{county}, {nation}" from placeText
 * (never the data's grouping, e.g. "Britain & Ireland").
 *
 * Brief 144: THE CARD IS ALWAYS THE MAP. With coordinates it renders the
 * course's static map image (StaticCourseMap) with the glassy orange pin,
 * never the course photo, and no load/fail state machine. Being an image, it
 * stays mounted while the expanded sheet's live map is open. Taps (map and
 * Directions) open MapExpandedView; LocationMapCard is untouched.
 *
 * No coordinates at all — one plain sentence, as before.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Navigation } from 'lucide-react';

import { StaticCourseMap } from '@/components/map/StaticCourseMap';
import { MAP_CONFIG } from '@/config/maps';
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
}

const WhereItIs: React.FC<WhereItIsProps> = ({
  courseId,
  courseName,
  locationText,
  coords,
  coordsLoading,
  nearby,
  osmAttribution = false,
}) => {
  const { t } = useTranslation('courses');
  const [expanded, setExpanded] = React.useState(false);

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
          {coords ? (
            <StaticCourseMap lat={coords.lat} lng={coords.lng} colorful zoom={MAP_CONFIG.ZOOM.PREVIEW} markerSize="xs" height={170} alt={`Map of ${courseName}`} />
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
        />
      ) : null}
    </Section86>
  );
};

export default WhereItIs;
