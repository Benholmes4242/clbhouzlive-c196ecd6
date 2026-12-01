/** Brief 75: same-tour event switcher under OverviewTourSwitcher. Renders only
 * for two or more slides; the parent keeps slide selection (onSelect is the
 * swipe path), so this control never owns the active slide. */
import { Button } from '@/components/ui/button';
import type { CSSProperties } from 'react';
import type { HeroSlide } from '../../hooks/useHeroCarouselData';
import { eventSwitcherName, eventSwitcherPlace } from './hybridOverviewRules';

export function OverviewEventSwitcher({ slides, activeId, onSelect }: { slides: HeroSlide[]; activeId: string; onSelect: (id: string) => void }) {
  if (slides.length < 2) return null;
  const places = slides.map(s => eventSwitcherPlace(s.tournament));
  const anyPlace = places.some(Boolean);
  return <div className="ov48-switcher-events" data-overview-event-switcher role="group" aria-label="Event" style={{ '--ov48-events': slides.length } as CSSProperties}>
    {slides.map((s, i) => {
      const id = s.tournament.id;
      return <Button key={id} variant={null} size={null} aria-pressed={id === activeId} onClick={() => { if (id !== activeId) onSelect(id); }}>
        <span className="ov48-event-name">{eventSwitcherName(s.tournament.name)}</span>
        {anyPlace && <span className="ov48-event-place">{places[i] ?? '\u00a0'}</span>}
      </Button>;
    })}
  </div>;
}
