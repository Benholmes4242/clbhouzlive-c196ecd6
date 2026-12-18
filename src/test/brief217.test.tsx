/**
 * Brief 217: every photo hero sits 52px under the top islands (option D).
 * Structure and source checks only: the island-anchored line is a CSS length,
 * so no check here resolves it to a number in a browser.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  HERO_BAND_ATTR, HERO_CONTENT_BOTTOM, HERO_CONTENT_TOP, HERO_ISLAND_GAP, HERO_LEGACY_LINE, HERO_NEXT_SECTION,
  HERO_PHOTO_HEIGHT, HERO_PHOTO_OVERHANG, HERO_WRAP_ATTR, heroBandSpacing,
} from '@/lib/heroHeights';
import { CHROME_BREATHING, CHROME_CLEARANCE, CHROME_ISLAND_H_FALLBACK, CHROME_TOP_GAP } from '@/lib/chromeClearance';
import { OVERVIEW_KICKER_LINE_HEIGHT, OVERVIEW_KICKER_ROW_HEIGHT, OVERVIEW_LIVE_STACK } from '@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandGeometry';

const source = (path: string) => readFileSync(`src/${path}`, 'utf8');
const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

const HEROES = [
  'components/courses/CoursesPageHero.tsx',
  'components/golf-club/GolfClubView.tsx',
  'components/business/hero/ClubProfileHero.tsx',
  'components/profile/hero/ProfileCoverBand.tsx',
  'components/profile/hero/HeroShell.tsx',
  'features/tourhub/components/overview-v3/HybridPhotoFrame.tsx',
  'features/tourhub/components/overview-v3/HybridHeroBands/PhotoBand.tsx',
  'features/tourhub/tournament-v2/sections/TournamentV3Sections.tsx',
  'features/amateur/AmateurHero.tsx',
  'features/review-v2/components/ReviewCourseHero.tsx',
];

describe('Brief 217 §1: the island-anchored line', () => {
  it('HERO_LEGACY_LINE is the old fixed start line, unchanged', () => {
    expect(HERO_LEGACY_LINE).toBe(HERO_PHOTO_HEIGHT - HERO_CONTENT_BOTTOM - OVERVIEW_LIVE_STACK + (OVERVIEW_KICKER_ROW_HEIGHT - OVERVIEW_KICKER_LINE_HEIGHT) / 2);
    expect(HERO_PHOTO_HEIGHT).toBe(350);
  });

  it('HERO_ISLAND_GAP is 52', () => {
    expect(HERO_ISLAND_GAP).toBe(52);
  });

  it('HERO_CONTENT_TOP is built from the chrome constants, with the max() guard for routes without islands', () => {
    expect(HERO_CONTENT_TOP).toBe(
      `max(calc(env(safe-area-inset-top, 0px) + ${CHROME_TOP_GAP + CHROME_ISLAND_H_FALLBACK + HERO_ISLAND_GAP}px), calc(${CHROME_CLEARANCE} - ${CHROME_BREATHING}px + ${HERO_ISLAND_GAP}px))`,
    );
    // No notch, 46px islands: 10 + 46 + 52.
    expect(CHROME_TOP_GAP + CHROME_ISLAND_H_FALLBACK + HERO_ISLAND_GAP).toBe(108);
  });

  it('HERO_PHOTO_OVERHANG is how far the text moved up, never negative', () => {
    expect(HERO_PHOTO_OVERHANG).toBe(`max(0px, calc(${HERO_LEGACY_LINE}px - ${HERO_CONTENT_TOP}))`);
  });

  it('the file types no chrome number of its own', () => {
    const text = source('lib/heroHeights.ts');
    expect(text).toContain("from '@/lib/chromeClearance'");
    expect(text).not.toMatch(/\b(108|46|72|167)px/);
  });

  it('heroBandSpacing returns exactly the three values', () => {
    expect(heroBandSpacing()).toEqual({
      paddingTop: `calc(${HERO_CONTENT_TOP} - 0px)`,
      paddingBottom: `calc(${HERO_CONTENT_BOTTOM}px + ${HERO_PHOTO_OVERHANG})`,
      marginBottom: `calc(-1 * ${HERO_PHOTO_OVERHANG})`,
    });
  });

  it('a kicker-row offset comes off the top only', () => {
    const plain = heroBandSpacing();
    const offset = heroBandSpacing(7.4);
    expect(offset.paddingTop).toBe(`calc(${HERO_CONTENT_TOP} - 7.4px)`);
    expect(offset.paddingBottom).toBe(plain.paddingBottom);
    expect(offset.marginBottom).toBe(plain.marginBottom);
  });
});

describe('Brief 217 §2: every photo hero uses heroBandSpacing', () => {
  it.each(HEROES)('%s', (path) => {
    const text = source(path);
    expect(text).toContain('heroBandSpacing(');
    expect(text).toMatch(/HERO_BAND_ATTR/);
  });

  it('no file outside heroHeights.ts pads with HERO_CONTENT_TOP directly', () => {
    const offenders = walk('src')
      .filter((path) => /\.(ts|tsx)$/.test(path) && !path.startsWith('src/test/') && path !== 'src/lib/heroHeights.ts')
      .filter((path) => /paddingTop:\s*HERO_CONTENT_TOP\b(?! -)|padding-top:\s*HERO_CONTENT_TOP/.test(readFileSync(path, 'utf8')))
      // The tournament skeleton keeps a fixed band and anchors only its text.
      .filter((path) => path !== 'src/components/skeletons/TournamentPageSkeleton.tsx');
    expect(offenders).toEqual([]);
  });

  it('the Tour live band is top-anchored in play, with the overhang margin', () => {
    const text = source('features/tourhub/components/overview-v3/HybridHeroBands/PhotoBand.tsx');
    expect(text).toContain('const KICKER_ROW_OFFSET = (OVERVIEW_KICKER_ROW_HEIGHT - OVERVIEW_KICKER_LINE_HEIGHT) / 2;');
    expect(text).toContain('const notInPlaySpacing = heroBandSpacing(KICKER_ROW_OFFSET);');
    expect(text).toContain('top: inPlay ? `calc(${HERO_CONTENT_TOP} - ${KICKER_ROW_OFFSET}px)` : undefined,');
    expect(text).not.toContain('bottom: inPlay ? HERO_CONTENT_BOTTOM');
    expect(text).toContain('marginBottom: `calc(-1 * ${HERO_PHOTO_OVERHANG})`,');
    expect(text).toContain('height: inPlay ? photoBandHeight(bandHeight) : undefined,');
    expect(text).toContain('paddingTop: inPlay ? undefined : notInPlaySpacing.paddingTop,');
    expect(text).toContain('paddingBottom: inPlay ? undefined : notInPlaySpacing.paddingBottom,');
  });

  it('the profile hero reserve is the max() form, so the reserved height is unchanged', () => {
    expect(source('components/profile/hero/HeroShell.tsx')).toContain(
      'minHeight: coverUrl ? `calc(max(${HERO_LEGACY_LINE}px, ${HERO_CONTENT_TOP}) + ${HERO_TALLEST_CONTENT}px)` : undefined,',
    );
  });

  it('the stacked news layout still starts at CHROME_CLEARANCE and is not a hero band', () => {
    const text = source('features/tourhub/components/overview-v3/HybridPhotoFrame.tsx');
    expect(text).toContain('style={stacked ? { paddingTop: CHROME_CLEARANCE, paddingBottom: HERO_CONTENT_BOTTOM } : heroBandSpacing()}');
    expect(text).toContain('{...(stacked ? {} : HERO_BAND_ATTR)}');
  });

  it('the review hero keeps its opt-in class path out of the shared spacing', () => {
    expect(source('features/review-v2/components/ReviewCourseHero.tsx')).toContain('...(className ? {} : heroBandSpacing())');
  });
});

describe('Brief 217 §4: loading states use the same line', () => {
  it.each([
    'features/tourhub/components/overview-v3/HybridOverviewShell.tsx',
    'components/skeletons/tourOverviewSkeletonShell.tsx',
    'components/skeletons/CourseDetailSkeleton.tsx',
    'components/skeletons/ProfileSurfaceSkeleton.tsx',
    'components/skeletons/PlayerPageSkeleton.tsx',
  ])('%s takes heroBandSpacing and marks its band', (path) => {
    const text = source(path);
    expect(text).toContain('heroBandSpacing()');
    expect(text).toContain('{...HERO_BAND_ATTR}');
    expect(text).not.toContain('HERO_CONTENT_TOP');
  });

  it('the profile skeleton passes the line and the overhang to its stylesheet', () => {
    const text = source('components/skeletons/ProfileSkeleton.tsx');
    expect(text).toContain("['--pf98-hero-top' as string]: HERO_CONTENT_TOP");
    expect(text).toContain("['--pf98-hero-overhang' as string]: HERO_PHOTO_OVERHANG");
    expect(text).toContain('className="pf98-skeleton-hero" {...HERO_BAND_ATTR}');
    const css = source('components/profile/overview/profile98.css');
    expect(css).toContain('padding-top:var(--pf98-hero-top)');
    expect(css).toContain('padding-bottom:calc(18px + var(--pf98-hero-overhang, 0px))');
    expect(css).toContain('margin-bottom:calc(-1 * var(--pf98-hero-overhang, 0px))');
  });

  it('the tournament skeleton keeps its band and starts the text on the line', () => {
    const text = source('components/skeletons/TournamentPageSkeleton.tsx');
    expect(text).toContain('height: HERO_PHOTO_HEIGHT');
    expect(text).toContain('minHeight: TOUR_HERO_BAND_H');
    expect(text).not.toContain("justifyContent: 'flex-end'");
    expect(text.match(/paddingTop: HERO_CONTENT_TOP,/g)).toHaveLength(2);
    expect(text.match(/marginBottom: `calc\(-1 \* \$\{HERO_PHOTO_OVERHANG\}\)`/g)).toHaveLength(2);
    expect(text.match(/\{\.\.\.HERO_BAND_ATTR\}/g)).toHaveLength(2);
  });

  it('the Courses hero bones sit inside the hero, so they start on its line', () => {
    const text = source('components/courses/CoursesPageHero.tsx');
    expect(text).toMatch(/\{loading \? <HeroBones \/> : \(/);
  });
});

describe('Brief 217 §3: what follows a hero paints above it', () => {
  it('the shared constants', () => {
    expect(HERO_NEXT_SECTION).toEqual({ position: 'relative', zIndex: 1 });
    expect(HERO_BAND_ATTR).toEqual({ 'data-hero-band': '' });
    expect(HERO_WRAP_ATTR).toEqual({ 'data-hero-wrap': '' });
  });

  it('one rule positions every sibling after a hero band or its wrapper, at zero specificity and with no z-index', () => {
    const css = source('index.css');
    const rule = css.match(/:where\(\[data-hero-band\], \[data-hero-wrap\]\) ~ \* \{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule![1].trim()).toBe('position: relative;');
  });

  it('Courses: the tab row and the list are full-width boxes above the hero, with no ground of their own', () => {
    const text = source('components/courses/CoursesContent.tsx');
    const row = text.slice(text.indexOf('ref={shellTabsAnchor}'), text.indexOf('<CoursesShellTabs'));
    expect(row).toContain('...HERO_NEXT_SECTION,');
    expect(row).toContain("display: 'flow-root',");
    expect(row).toContain("background: 'transparent',");
    expect(row).not.toContain('var(--bg-page)');
    expect(text).toContain(`<div className="px-4 pt-0" data-ct126-heads="" data-hero-next="" style={{ position: 'relative', display: 'flow-root' }}>`);
    expect(text).toContain(`<div data-hero-next="" style={{ position: 'relative', display: 'flow-root' }}><Top100CoursesHubPanel /></div>`);
    expect(text.indexOf('<CoursesPageHero />')).toBeLessThan(text.indexOf('{shellTabsNode}'));
  });

  it('Tour overview: both button rows share one box above the hero, and the band has no ground', () => {
    const text = source('features/tourhub/components/overview-v3/OverviewHero.tsx');
    const at = text.indexOf(`<div data-hero-next="" style={{ ...HERO_NEXT_SECTION, display: 'flow-root' }}>`);
    expect(at).toBeGreaterThan(-1);
    const box = text.slice(at, text.indexOf('</div>', text.indexOf('<OverviewEventSwitcher', at)));
    expect(box).toContain('<OverviewTourSwitcher');
    expect(box).toContain('<OverviewEventSwitcher');
    expect(text.match(/data-hero-wrap=""/g)).toHaveLength(2);
    const band = source('features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand.tsx');
    expect(band.match(/data-hero-next="" style=\{\{ background: 'transparent' \}\}/g)).toHaveLength(2);
    expect(band).not.toContain('background: PAGE_CANVAS');
  });

  it.each([
    ['Tournament page', 'features/tourhub/tournament-v2/TournamentPage.tsx', '<div data-tv-section="hero" data-hero-wrap=""><OverviewHybridPhoto', 2],
    ['Tournament hero', 'features/tourhub/tournament-v2/sections/TournamentV3Sections.tsx', '<div data-tv-section="hero" data-hero-wrap="">', 2],
    ['Live tab', 'features/tourhub/leaderboard/LeaderboardTab.tsx', '<div data-lb63-hero data-hero-wrap="">', 1],
    ['Players front page', 'features/tourhub/players-v2/front/FrontPage.tsx', '<div data-players-hero data-hero-wrap="">', 1],
    ['Player page', 'features/tourhub/player-v2/sections/HeroSection.tsx', '<section data-player-hero data-hero-wrap="">', 1],
    ['Review composer', 'features/review-v2/components/ReviewStepOneHero.tsx', '<div className="rw-hero" data-step1-hero data-hero-wrap="">', 1],
    ['Review receipt', 'features/review-v2/components/ReviewReceipt.tsx', '<div className="rw-hero" data-receipt-hero data-hero-wrap="">', 1],
    ['Personal profile hero', 'components/profile/hero/ProfileHero.tsx', '<div className="pf98" data-hero-wrap="">', 1],
    ['Personal profile page', 'pages/ProfilePageV2.tsx', '<div className="relative z-10 pointer-events-auto" data-hero-wrap="">', 1],
    ['Business profile', 'components/business/hero/BusinessProfileHero.tsx', '<div className="pf98 biz110-hero" data-biz110-hero data-hero-wrap="">', 1],
  ] as const)('%s: the hero wrapper is marked, so the sections after it follow the rule', (_page, path, marker, count) => {
    expect(source(path).split(marker).length - 1).toBe(count);
  });

  it('Course detail: the hero is a marked band whose siblings are the page sections', () => {
    const text = source('components/golf-club/GolfClubView.tsx');
    expect(text.match(/\{\.\.\.HERO_BAND_ATTR\}/g)).toHaveLength(2);
    const page = text.slice(text.indexOf('<div className="min-h-screen w-full" data-course-detail>'));
    expect(page.indexOf('{cinematicHero}')).toBeLessThan(page.indexOf('{playedRow}'));
    expect(page.indexOf('{playedRow}')).toBeLessThan(page.indexOf('{courseTopTenCard}'));
    expect(page.indexOf('{courseTopTenCard}')).toBeLessThan(page.indexOf('data-course-review-tabs'));
  });

  it('Club hero: the actions row after the cover paints above it', () => {
    expect(source('components/business/hero/ClubProfileHero.tsx')).toContain("<div style={{ position: 'relative', zIndex: 1 }}>\n        <div\n          data-club-actions");
  });

  it('the tournament skeleton tiles and rows are positioned above its band', () => {
    expect(source('components/skeletons/TournamentPageSkeleton.tsx').match(/\.\.\.HERO_NEXT_SECTION,/g)).toHaveLength(2);
  });
});
