import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SeasonRow } from '@/features/tourhub/schedule-v2/SeasonRow';
import type { SeasonEvent } from '@/features/tourhub/schedule-v2/useSeasonTimeline';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

afterEach(cleanup);

const INK = 'rgb(248, 250, 252)';
const AMBER = 'rgb(247, 147, 30)';
const LIVE_GREEN = 'rgb(61, 220, 151)';
const INK_FAINT = 'rgba(248, 250, 252, 0.42)';

function event(overrides: Partial<SeasonEvent> = {}): SeasonEvent {
  return {
    id: 'event-1',
    tourSlug: 'pgad',
    name: 'Simmons Bank Open for the Snedeker Foundation',
    venueName: 'Trump International Golf Links (Ireland)',
    venueCity: 'Clare',
    venueCountry: 'IRL',
    purse: 6_000_000,
    eventType: null,
    golfCourseId: null,
    startDate: '2026-09-10',
    endDate: '2026-09-13',
    status: 'closed',
    state: 'completed',
    isMajor: false,
    isPlayoff: false,
    isThisWeek: false,
    daysAway: null,
    contextLabel: '',
    eventNumber: 1,
    champion: {
      playerId: 'p-ortiz',
      name: 'Angel Ortiz',
      displayName: 'A. Ortiz',
      photoUrl: null,
      tourCode: 'pgad',
      scoreText: '−26',
      score: -26,
    },
    ...overrides,
  };
}

/** The right column is the third grid cell of the row button. */
function rightColumn(container: HTMLElement): HTMLElement {
  const button = container.querySelector('button')!;
  return button.children[2] as HTMLElement;
}

describe('SeasonRow rebuilt grammar', () => {
  it('renders the date block, kicker, name, venue and date span in the Brief 66 grid', () => {
    render(<SeasonRow event={event()} onSelect={() => {}} />);
    const button = screen.getByRole('button');
    expect(button.className).toBe('sc66-row');
    // Date block: two-digit day over the weekday.
    const dateBlock = button.children[0] as HTMLElement;
    expect(dateBlock.textContent).toBe('10THU');
    expect(dateBlock.className).toBe('sc66-ad');
    expect([...dateBlock.children].map(c => c.tagName)).toEqual(['B', 'SMALL']);
    // Copy column: tour label, name, venue, dates.
    expect(screen.getByText('Korn Ferry')).toBeInTheDocument();
    expect(screen.getByText('Simmons Bank Open for the Snedeker Foundation').className).toBe('sc66-n');
    expect(screen.getByText('Trump International Golf Links (Ireland) · Clare').className).toBe('sc66-venue');
    expect(screen.getByText('Thu 10 – Sun 13 Sept')).toBeInTheDocument();
  });

  it('completed: WON person line with headshot and surname; score coloured by getScoreColor on the right', () => {
    const { container } = render(<SeasonRow event={event()} onSelect={() => {}} />);
    const who = container.querySelector('[data-row-person="won"]') as HTMLElement;
    expect(who.querySelector('[data-face]')).not.toBeNull();
    expect(who.textContent).toContain('Ortiz');
    const score = rightColumn(container).querySelector('em') as HTMLElement;
    expect(score.textContent).toBe('−26');
    expect(score.style.color).toBe('rgb(226, 75, 63)'); // TOPAR_UNDER_DARK
  });

  it('upcoming with a defending champion: DEFENDS person line plus the short purse', () => {
    const { container } = render(
      <SeasonRow
        event={event({
          state: 'upcoming',
          status: 'scheduled',
          champion: null,
          purse: 3_250_000,
          defendingChampion: { name: 'Shane Lowry', photoUrl: null },
        })}
        onSelect={() => {}}
      />,
    );
    expect((container.querySelector('[data-row-person="defends"]') as HTMLElement).textContent).toContain('Lowry');
    expect(rightColumn(container).textContent).toContain('$3.25m');
  });

  it('upcoming without a defender shows the purse alone; neither known shows nothing', () => {
    const { container, unmount } = render(
      <SeasonRow
        event={event({ state: 'upcoming', status: 'scheduled', champion: null, defendingChampion: null, purse: 9_000_000 })}
        onSelect={() => {}}
      />,
    );
    expect(rightColumn(container).textContent).toBe('$9m');
    unmount();

    const { container: empty } = render(
      <SeasonRow
        event={event({ state: 'upcoming', status: 'scheduled', champion: null, defendingChampion: null, purse: null })}
        onSelect={() => {}}
      />,
    );
    expect(rightColumn(empty).textContent).toBe('');
  });

  it('live outright leader: LEADS person line with surname, score on the right', () => {
    const { container } = render(
      <SeasonRow
        event={event({
          state: 'live',
          status: 'inprogress',
          champion: null,
          leader: {
            playerId: 'p-fleet',
            name: 'Tommy Fleetwood',
            displayName: 'T. Fleetwood',
            photoUrl: null,
            tourCode: 'pga',
            totalText: '−15',
            score: -15,
            tiedCount: 1,
            currentRound: 3,
          },
        })}
        onSelect={() => {}}
      />,
    );
    const who = container.querySelector('[data-row-person="leads"]') as HTMLElement;
    expect(who.textContent).toContain('Fleetwood');
    expect(rightColumn(container).textContent).toContain('−15');
  });

  it('live tied: no headshot, the tied count in the name place', () => {
    const { container } = render(
      <SeasonRow
        event={event({
          state: 'live',
          status: 'inprogress',
          champion: null,
          leader: {
            playerId: null,
            name: 'Shared lead',
            displayName: 'Shared lead',
            photoUrl: null,
            tourCode: 'pgad',
            totalText: '−9',
            score: -9,
            tiedCount: 3,
            currentRound: 2,
          },
        })}
        onSelect={() => {}}
      />,
    );
    const who = container.querySelector('[data-row-person="tied"]') as HTMLElement;
    expect(who.querySelector('[data-face]')).toBeNull();
    expect(who.querySelector('img')).toBeNull();
    expect([...who.children].map(c => c.tagName)).toEqual(['SMALL', 'B']);
  });

  it('one neutral outline badge by priority, never amber', () => {
    const { container, unmount } = render(
      <SeasonRow event={event({ isMajor: true, isPlayoff: true, eventType: 'team' })} onSelect={() => {}} />,
    );
    let tags = container.querySelectorAll('.sc66-badge');
    expect(tags.length).toBe(1);
    expect((tags[0] as HTMLElement).getAttribute('data-row-badge')).toBe('major');
    expect((tags[0] as HTMLElement).style.color).toBe('');
    unmount();

    const { container: finale } = render(
      <SeasonRow event={event({ name: 'DP World Tour Championship', isPlayoff: true })} onSelect={() => {}} />,
    );
    tags = finale.querySelectorAll('.sc66-badge');
    expect(tags.length).toBe(1); // SEASON FINALE beats PLAYOFFS
    expect((tags[0] as HTMLElement).getAttribute('data-row-badge')).toBe('seasonFinale');
    unmount();

    const { container: team } = render(
      <SeasonRow event={event({ name: 'Solheim Cup', eventType: 'team' })} onSelect={() => {}} />,
    );
    tags = team.querySelectorAll('.sc66-badge');
    expect(tags.length).toBe(1);
  });

  it('no tag for an ordinary event', () => {
    const { container } = render(<SeasonRow event={event()} onSelect={() => {}} />);
    expect(container.querySelectorAll('.sc66-badge').length).toBe(0);
  });

  it('venue line drops region words and falls back to the country only when there is no city', () => {
    const { unmount } = render(
      <SeasonRow event={event({ venueCity: 'Asia', venueCountry: 'KOR' })} onSelect={() => {}} />,
    );
    expect(screen.getByText('Trump International Golf Links (Ireland) · KOR')).toBeInTheDocument();
    unmount();
    render(
      <SeasonRow event={event({ venueCity: null, coursePlace: null, venueCountry: 'Caribbean' })} onSelect={() => {}} />,
    );
    expect(screen.getByText('Trump International Golf Links (Ireland)')).toBeInTheDocument();
  });

  it('a followed winner takes the white star; the field line is white and played-here stays amber', () => {
    const { container } = render(
      <SeasonRow
        event={event()}
        you={{ followedPlayerId: 'p-ortiz', fieldNames: ['Fleetwood', 'Hatton'], playedHere: true }}
        onSelect={() => {}}
      />,
    );
    const name = container.querySelector('[data-row-person="won"] b') as HTMLElement;
    expect(name.textContent).toContain('★ Ortiz');
    expect(name.style.color).toBe('');
    expect((container.querySelector('[data-row-field]') as HTMLElement).style.color).toBe('');
    const amberLines = container.querySelectorAll('button span[style*="rgb(247, 147, 30)"]');
    // played-here line only
    expect(amberLines.length).toBe(1);
  });

  it('guests (no you prop) get no amber lines and no star', () => {
    const { container } = render(<SeasonRow event={event()} onSelect={() => {}} />);
    expect(container.querySelectorAll('button span[style*="rgb(247, 147, 30)"]').length).toBe(0);
    expect(container.textContent).not.toContain('★');
  });

  it('surnames sit in the copy column person line, never the right column', () => {
    const { container } = render(<SeasonRow event={event()} onSelect={() => {}} />);
    expect(rightColumn(container).textContent).not.toContain('Ortiz');
    expect((container.querySelector('.sc66-who b') as HTMLElement).textContent).toBe('Ortiz');
  });
});
