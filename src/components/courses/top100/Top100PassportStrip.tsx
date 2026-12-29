/** Brief 276 — your passport for the list on screen, at the top of the Top 100 tab (top100_tab_passport_mock.html).
 *  The cover at its stage, the count, what is left, and the "+N" waiting; tapping opens the passport.
 *  Signed out or a guest: nothing. No stamps on this list yet: an empty cover and how stamps are earned. */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Pressable from '@/components/ui/Pressable';
import { COVER_LEATHER, CoverCrest, coverStage } from '@/features/top100-collection/Top100Courses';
import type { CollectionPayload } from '@/features/top100-collection/collectionRules';
import { PASSPORT_COPY } from './top100PassportRules';
import './top100Passport.css';

export const top100PassportRoute = (slug: string) => `/profile?tab=overview&honour=top100:${slug}`;

/** The strip's line under the count. */
export function passportStripLine(label: string, collected: number, total: number): string {
  return collected >= total ? `Your ${label} passport · complete` : `Your ${label} passport · ${total - collected} to collect`;
}

export function Top100PassportStripShell() {
  return <div className="t276-pp t276-pp-shell" aria-hidden data-top100-passport-shell><span className="t276-mini t276-sk" /><span className="t276-txt"><span className="t276-sk t276-sk-a" /><span className="t276-sk t276-sk-b" /></span></div>;
}

export function Top100PassportStrip({ slug, label, data, waiting }: { slug: string; label: string; data: CollectionPayload | null | undefined; waiting: number }) {
  const navigate = useNavigate();
  if (!data) return null;
  const leather = COVER_LEATHER[slug] ?? '#2A2E3A';
  const total = data.total > 0 ? data.total : 100;
  const open = () => navigate(top100PassportRoute(slug));
  if (data.collected <= 0) {
    return <Pressable as="button" className="t276-pp-btn" innerClassName="t276-pp t276-pp-empty" innerStyle={{ display: 'flex' }} onPress={open} data-top100-passport="empty" aria-label={PASSPORT_COPY.start(label)}>
      <span className="t276-mini t100c-s1" style={{ ['--t100c-leather' as string]: leather } as React.CSSProperties}><CoverCrest size={18} /></span>
      <span className="t276-txt"><b className="t276-start">{PASSPORT_COPY.start(label)}</b><span className="t276-line">{PASSPORT_COPY.startLine}</span></span>
    </Pressable>;
  }
  const stage = coverStage(data.collected);
  return <Pressable as="button" className="t276-pp-btn" innerClassName="t276-pp" innerStyle={{ display: 'flex' }} onPress={open} data-top100-passport={stage} aria-label={`Open your ${label} passport, ${data.collected} of ${total}`}>
    <span className={`t276-mini t100c-s${stage}`} style={{ ['--t100c-leather' as string]: leather } as React.CSSProperties}>
      {waiting > 0 ? <span className="t276-wait" data-top100-passport-waiting={waiting}>+{waiting}</span> : null}
      <CoverCrest size={18} foil={stage >= 2} />
    </span>
    <span className="t276-txt"><b className="t276-big">{data.collected}<em>/{total}</em></b><span className="t276-line">{passportStripLine(label, data.collected, total)}</span></span>
    <span className="t276-go">{PASSPORT_COPY.open}</span>
  </Pressable>;
}
