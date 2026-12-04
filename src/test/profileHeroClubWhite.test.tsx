/**
 * BRIEF_PROFILE_HERO_CLUB_WHITE — updated by Brief 98: the home club belongs
 * to the shared ov48 kicker above the name. The add-home-club prompt is full
 * white; its former W_55 rule is retired.
 *
 * The band is a pure presentational block: it takes its photograph, avatar,
 * name, subline and controls as props, so the test renders it directly.
 * react-i18next is mocked because the band's HeroShell import reaches
 * @/i18n/format, which loads the i18n index at module load.
 */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

import { ProfileCoverBand } from '@/components/profile/hero/ProfileCoverBand';
const css = readFileSync(resolve(__dirname, '../components/profile/overview/profile98.css'), 'utf8');
const sharedCss = readFileSync(resolve(__dirname, '../styles/tour-overview-hybrid.css'), 'utf8');

const NAME = 'Kristian Andberg';

describe('BRIEF_PROFILE_HERO_CLUB_WHITE', () => {
  it('puts the home club in the ov48 kicker above the name', () => {
    render(
      <ProfileCoverBand
        coverUrl={null}
        avatar={<span>KA</span>}
        displayName={NAME}
        subline="Kristianstad Golf Club"
      />,
    );

    const name = screen.getByRole('heading', { level: 1 });
    const kicker = screen.getByText('Kristianstad Golf Club');

    const kickerRow = kicker.closest('.ov48-kicker');
    expect(kickerRow).toHaveClass('ov48-kicker');
    expect(kickerRow).toHaveTextContent('Kristianstad Golf Club');
    expect(kickerRow?.compareDocumentPosition(name)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    // jsdom does not apply stylesheets: inspect the scoped name rule directly.
    expect(name).toHaveClass('pf98-name');
    expect(css).toMatch(/\.pf98-name\s*\{[^}]*font-size:\s*28px/);
    expect(css).toMatch(/\.pf98-name\s*\{[^}]*font-weight:\s*700/);
    expect(css).toMatch(/\.pf98-name\s*\{[^}]*letter-spacing:\s*-(?:0)?\.04em/);
    expect(css).toMatch(/\.pf98-name\s*\{[^}]*line-height:\s*1\.04/);
    expect(name.style.textShadow).toBe('');
  });

  it('shows the add-home-club prompt in full white', () => {
    const onAddHomeClub = vi.fn();
    render(
      <ProfileCoverBand
        coverUrl={null}
        avatar={<span>KA</span>}
        displayName={NAME}
        subline={null}
        onAddHomeClub={onAddHomeClub}
        addHomeClubLabel="Add your home club"
      />,
    );

    const prompt = screen.getByRole('button', { name: 'Add your home club' });

    expect(prompt).toHaveClass('pf98-add-home');
    expect(css).toMatch(/\.pf98-add-home\s*\{[^}]*color:\s*var\(--ov48-ink\)/);
    expect(sharedCss).toMatch(/--ov48-ink:\s*#F8FAFC\s*;/);
    fireEvent.click(prompt);
    expect(onAddHomeClub).toHaveBeenCalledTimes(1);
  });
});
