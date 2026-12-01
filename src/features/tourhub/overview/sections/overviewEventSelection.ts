/** One above-Coming-up selection owns Also this week's eligibility/cap and
 * all hero-river exclusions. Coming up's ordering also runs before the fetch
 * cap so same-day purse/tour ties cannot disappear at the catalogue boundary. */
import type { HeroSlide } from '../../hooks/useHeroCarouselData';
import { tourPriorityIndex } from '../../_shared/tourOrder';

export function isAlsoThisWeek(slide: HeroSlide, now = new Date()): boolean {
  if (slide.type === 'live') return true;
  if (slide.type === 'completed') {
    const age = now.getTime() - new Date(slide.tournament.endDate).getTime();
    return Number.isFinite(age) && age >= 0 && age < 3 * 86_400_000;
  }
  if (slide.type !== 'upcoming') return false;
  // Brief 74 §2: compare UTC calendar days, so a date-only start of today
  // (midnight UTC) is never rejected as past.
  const startDay = (slide.tournament.startDate ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDay)) return false;
  const endDay = (slide.tournament.endDate ?? '').slice(0, 10) || startDay;
  const today = now.toISOString().slice(0, 10);
  const sunday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + ((7 - now.getUTCDay()) % 7)))
    .toISOString().slice(0, 10);
  if (startDay >= today && startDay <= sunday) return true;
  return startDay <= today && endDay >= today;
}

export function selectOverviewEventsAbove(slides: HeroSlide[], viewingId: string | null, now = new Date()) {
  const alsoWeek = slides.filter(slide => slide.tournament.id !== viewingId && isAlsoThisWeek(slide, now)).slice(0, 4);
  const usedIds = [...new Set([...slides, ...alsoWeek].map(slide => slide.tournament.id))];
  return { alsoWeek, usedIds };
}

export function compareComingUpEvents(
  a: { start_date: string; purse: number | null; tour_slug: string },
  b: { start_date: string; purse: number | null; tour_slug: string },
) {
  const dateOrder = (a.start_date ?? '').slice(0, 10).localeCompare((b.start_date ?? '').slice(0, 10));
  if (dateOrder) return dateOrder;
  if (a.purse == null && b.purse != null) return 1;
  if (a.purse != null && b.purse == null) return -1;
  return (b.purse ?? 0) - (a.purse ?? 0) || tourPriorityIndex(a.tour_slug) - tourPriorityIndex(b.tour_slug);
}