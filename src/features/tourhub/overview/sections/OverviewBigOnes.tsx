/** Brief 256: one catalogue read and one canonical photo batch. No viewer reads.
 * First-photo readiness has a bounded wait; pointer travel suppresses swipe taps. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { settled, useSectionReady } from '@/components/courses/browse/PageLoadGate';
import { Button } from '@/components/ui/button';
import { useTourSelection } from '../../context/TourSelectionContext';
import { useBatchCourseImages } from '../../hooks/useBatchCourseImages';
import { OverviewSectionHead } from './OverviewSectionHead';
import { displayEventName } from './ComingUp';
import { bigOnesCandidates, bigOnesLens, bigOnesWhen, londonCalendarDate, selectBigOnes, type BigOnesEvent } from './bigOnesRules';
import './bigOnes.css';

export function OverviewBigOnes() {
  const { selectedTourSlug } = useTourSelection();
  const lens = bigOnesLens(selectedTourSlug);
  const today = londonCalendarDate();
  const navigate = useNavigate();
  const { t } = useTranslation('tourhub');
  const query = useQuery({
    queryKey: ['overview', 'big-ones', today],
    queryFn: async (): Promise<BigOnesEvent[]> => {
      const { data, error } = await supabase.from('sr_tournaments')
        .select('id, name, start_date, end_date, status, event_type, golf_course_id, venue_name, venue_course_name, venue_city, venue_state, venue_country, season:sr_seasons(tour_name, year)')
        .gte('end_date', today).order('start_date', { ascending: true });
      if (error) throw error;
      return (data ?? []) as BigOnesEvent[];
    },
    staleTime: 60 * 60 * 1000,
  });
  const rows = query.isError ? [] : query.data ?? [];
  const candidates = useMemo(() => bigOnesCandidates(rows, lens, today), [rows, lens, today]);
  const photoQuery = useBatchCourseImages(candidates.photos);
  const selection = selectBigOnes(rows, lens, today, photoQuery.isError ? new Map() : photoQuery.data);
  const cards = selection.cards;
  const courseIds = [...new Set(cards.map(card => card.golf_course_id))];
  const names = useQuery({
    queryKey: ['overview', 'big-ones-course-names', courseIds],
    enabled: courseIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from('golf_courses').select('id, name').in('id', courseIds);
      if (error) throw error;
      return new Map((data ?? []).map(row => [row.id, row.name]));
    },
    staleTime: 60 * 60 * 1000,
  });
  const firstKey = cards[0] ? `${cards[0].id}:${cards[0].photo}` : null;
  const [imageSettled, setImageSettled] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number; scroll: number; moved: boolean } | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  useEffect(() => {
    if (!firstKey) return;
    const timer = window.setTimeout(() => setImageSettled(firstKey), 4000);
    return () => window.clearTimeout(timer);
  }, [firstKey]);
  useEffect(() => { if (rail.current) rail.current.scrollLeft = 0; setActive(0); }, [lens]);
  useSectionReady('bigOnes', settled(query) && (candidates.photos.length === 0 || settled(photoQuery)) && (cards.length === 0 || firstKey === imageSettled));
  if (!cards.length) return null;
  const road = selection.state === 'road';
  const year = cards[0].start_date.slice(0, 4);
  return <section className="overview-big-ones" data-overview-band="bigOnes" data-big-ones-state={selection.state}>
    <OverviewSectionHead
      eyebrow={road ? t('overview.bigOnes.roadEyebrow', { year, defaultValue: `THE ROAD AHEAD · ${year}` }) : t('overview.bigOnes.eyebrow', { year, defaultValue: `THE BIG ONES · ${year}` })}
      title={road ? t('overview.bigOnes.roadTitle', { defaultValue: 'Where the tour goes next' }) : t('overview.bigOnes.title', { defaultValue: 'Where the season gets made' })}
      action={t('overview.comingUp.linkLabel')}
      onAction={() => navigate(`/tourhub?tab=schedule&tour=${lens}`)} />
    <div className="big-ones-rail" ref={rail} onScroll={event => {
      setActive(Math.max(0, Math.min(cards.length - 1, Math.round(event.currentTarget.scrollLeft / 278))));
      if (pointer.current && event.currentTarget.scrollLeft !== pointer.current.scroll) { pointer.current.moved = true; setPressed(null); }
    }}>
      {cards.map((card, index) => <Button variant="ghost" type="button" key={card.id} className="big-ones-card" data-big-ones-card={card.id} data-card-pressed={pressed === card.id} aria-label={displayEventName(card.name)}
        onPointerDown={event => { pointer.current = { x: event.clientX, y: event.clientY, scroll: rail.current?.scrollLeft ?? 0, moved: false }; setPressed(card.id); }}
        onPointerMove={event => { const p = pointer.current; if (p && Math.hypot(event.clientX - p.x, event.clientY - p.y) > 8) { p.moved = true; setPressed(null); } }}
        onPointerUp={() => setPressed(null)} onPointerCancel={() => { if (pointer.current) pointer.current.moved = true; setPressed(null); }}
        onClick={event => { setPressed(null); if (event.detail === 0 || !pointer.current?.moved) navigate(`/courses/${card.golf_course_id}`); pointer.current = null; }}>
        <img src={card.photo} alt="" onLoad={() => { if (index === 0) setImageSettled(firstKey); }} onError={() => { if (index === 0) setImageSettled(firstKey); }} />
        <span className="big-ones-fade" aria-hidden />
        <span className="big-ones-when" data-big-ones-when>{bigOnesWhen(card, today) === 'THIS WEEK' ? t('overview.bigOnes.thisWeek', { defaultValue: 'THIS WEEK' }) : bigOnesWhen(card, today)}</span>
        <span className="big-ones-bottom"><span className="big-ones-name">{displayEventName(card.name)}</span><span className="big-ones-course">{names.data?.get(card.golf_course_id) ?? ''}</span></span>
        <span className="big-ones-press" aria-hidden />
      </Button>)}
    </div>
    <div className="big-ones-dots" aria-hidden="true">{cards.map((card, index) => <i key={card.id} data-active={index === active} />)}</div>
  </section>;
}