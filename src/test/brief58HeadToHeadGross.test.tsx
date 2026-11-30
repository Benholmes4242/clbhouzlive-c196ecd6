/** Brief 58 §4.4: the record is gross; points are gone. */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
import { headToHead, dedupeSharedRounds, type SharedGround } from '@/hooks/messaging/useSharedGround';
import { HeadToHeadCard } from '@/pages/messaging-v2/HeadToHeadCard';
import { inboxRecordLine } from '@/pages/messaging-v2/ConversationRow';
import type { SharedRoundResult } from '@/lib/whs/api';

const round = (d: string, s: 'W' | 'L' | 'T', g: 'W' | 'L' | 'T'): SharedRoundResult => ({
  play_date: d, course_id: 'c', course_name: 'X', user_stableford: 36, rival_stableford: 34,
  user_gross: 80, rival_gross: 84, stableford_outcome: s, gross_outcome: g,
});
// Stableford and gross disagree on every round.
const rounds = [round('2026-11-20', 'W', 'L'), round('2026-11-13', 'L', 'W'), round('2026-11-06', 'W', 'T'), round('2026-10-30', 'W', 'W')];
const t = (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '';
afterEach(() => cleanup());

describe('gross-led head to head', () => {
  it('shows the gross figure under the gross label with no points element', () => {
    const { container } = render(<HeadToHeadCard record={headToHead(rounds)!} rivalFirstName="Thomas" />);
    expect(screen.getByTestId('h2h-gross').textContent).toBe('2–1');
    expect(screen.queryByTestId('h2h-points')).toBeNull();
    expect(container.textContent).toContain('Head to head · gross');
  });
  it('lead sentence and halved clause follow gross', () => {
    const { container } = render(<HeadToHeadCard record={headToHead(rounds)!} rivalFirstName="Thomas" />);
    const p = container.querySelector('p')!;
    expect(p.textContent).toContain('You lead on gross');
    expect(p.querySelector('b')!.textContent).toBe('1 halved');
  });
  it('chips follow gross_outcome', () => {
    expect(headToHead(rounds)!.lastFive).toEqual(['L', 'W', 'H', 'W']);
  });
  it('inbox line reads gross with "on gross"', () => {
    const g: SharedGround = { rounds: dedupeSharedRounds(rounds), count: 4, lastCourseName: 'X', lastPlayDate: null, record: headToHead(rounds) };
    expect(inboxRecordLine(g, 'Danny', t).record).toBe('You lead 2–1 on gross');
  });
});
