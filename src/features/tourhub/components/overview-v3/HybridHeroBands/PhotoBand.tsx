/** The full-bleed, tappable photograph used only by the Tour Overview carousel.
 *  BUILD_TOUR_BUTTONS_UNDER_HERO §3: no "Full board ›" kicker link in ANY
 *  state — the Full leaderboard button under the board owns that navigation. */
import { useEffect, useState, type RefObject, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useOverviewBandReady } from '../overviewShells';
import type { HeadlineSegment } from '../../../overview/magazineCopy';
import { getScoreColor } from '../../../_shared/scoreColor';
import {
  CAPS_10,
  FONT,
  INK,
  OVERVIEW_SITUATION_INK,
} from '../../../_shared/tokens';
import { COURSE_GRADIENT, NUMERIC_STYLE, OVERVIEW_PHOTO_BAND_HEIGHT } from '../HybridHero.constants';
import { fmtScore, type HeroState } from '../HybridHero.utils';
import { MASTHEAD_KICKER, MASTHEAD_NAME, MASTHEAD_PLACE } from '@/components/courses/CourseMasthead';
import { OVERVIEW } from '../overviewTokens';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { RoundSpine } from './RoundSpine';
import { PhotoBandFade, photoBandHeight } from './photoBandMaterial';
import { HERO_CONTENT_TOP, HERO_PHOTO_OVERHANG, heroBandSpacing, HERO_BAND_ATTR } from '@/lib/heroHeights';
import { heroStateLine } from './heroStateLine';
import { heroStateLineShort } from './heroStateLineShort';
import './liveStates.css';
import { SkinsProgress } from '../../../skins/SkinsProgress';
import { OVERVIEW_KICKER_ROW_HEIGHT, OVERVIEW_KICKER_LINE_HEIGHT, OVERVIEW_TITLE_SIZE, OVERVIEW_TITLE_LINE_HEIGHT, OVERVIEW_TITLE_GAP, OVERVIEW_VENUE_LINE_HEIGHT, OVERVIEW_VENUE_GAP, OVERVIEW_FACE_SIZE, OVERVIEW_FACE_ROW_HEIGHT, OVERVIEW_FACE_GAP, OVERVIEW_LEADER_NAME_SIZE, OVERVIEW_LEADER_NAME_LINE_HEIGHT, OVERVIEW_LEADER_NAME_GAP, OVERVIEW_SENTENCE_FONT_SIZE, OVERVIEW_SENTENCE_LINE_HEIGHT, OVERVIEW_SENTENCE_MARGIN_TOP, OVERVIEW_SENTENCE_BLOCK, OVERVIEW_SPINE_LABEL_SIZE, OVERVIEW_SPINE_LABEL_LINE_HEIGHT, OVERVIEW_SPINE_MARGIN_TOP, OVERVIEW_SPINE_BLOCK } from './photoBandGeometry';
export { OVERVIEW_SENTENCE_FONT_SIZE, OVERVIEW_SENTENCE_LINE_HEIGHT, OVERVIEW_SENTENCE_MARGIN_TOP, OVERVIEW_SENTENCE_BLOCK, OVERVIEW_SPINE_LABEL_SIZE, OVERVIEW_SPINE_LABEL_LINE_HEIGHT, OVERVIEW_SPINE_MARGIN_TOP, OVERVIEW_SPINE_BLOCK } from './photoBandGeometry';


/** THE LIVE-ONLY LINES, measured from the same constants that style them.
 *  The overview band shrinks by exactly these amounts on states that don't
 *  render them (finished loses both, upcoming loses the spine), so the
 *  kicker and title land exactly where a live hero puts them. */

export interface HeroLeaderTrio {
  score: number;
  /** At most three faces; a longer tie still states its true count in `caps`. */
  faces: Array<{ key: string; name: string; candidates: string[] }>;
  /** "THREE TIED" or the sole leader's surname (caps from CSS). */
  caps: string | null;
}


export interface OverviewCountdownUnit {
  value: number;
  label: 'days' | 'hours' | 'minutes';
}

interface PhotoBandProps {
  title: string;
  venueName: string | null;
  datesString: string | null;
  venueImageUrl: string | null;
  state: HeroState;
  tourLabel: string | null;
  leader: HeroLeaderTrio | null;
  countdown: OverviewCountdownUnit[];
  startDay: string | null;
  heightPx?: number;
  /** Omitted on the tournament page: the band is then inert (no button role, cursor or key handling). */
  onOpen?: () => void;
  /** Tournament page only: the collapsing header observes this full-name h1. */
  titleRef?: RefObject<HTMLHeadingElement>;
  segments?: HeadlineSegment[];
  /** Recap only: follows its sentence within the existing content block. */
  footer?: ReactNode;
  note?: string | null;
  /** Season recap only: replaces the tour/state kicker verbatim. */
  kicker?: string | null;
  /** Season recap only: the race winner's points in the leader-trio slot (INK, no face). */
  figure?: { value: string; caps: string } | null;
  /** Overrides data-overview-photo-state (the recap reports 'recap'). */
  stateKey?: string;
  /** Overview live states: the round just finished, when between rounds. */
  afterRound?: number | null;
  /** Overview-only derived delay; absent on tournament pages. */
  delayedRound?: number | null;
  /** Overview live states: before anyone tees off, the first tee time (HH:MM) in the leader slot. */
  firstTee?: string | null;
  /** Overview live states: the suspended spine node shows a pause mark. */
  pauseSpine?: boolean;
  /** Brief 47: a skins game swaps the kicker, leader block, sentence and
   * R1–R4 strip for its skins figure, lead line and hole progress. */
  skins?: PhotoBandSkins | null;
}

export interface PhotoBandSkins {
  kicker: string;
  count: number | null;
  caps: string;
  face: { key: string; name: string; candidates: string[] } | null;
  lead: string;
  progress: { fraction: number; left: string; right: string } | null;
}

/** Skins lead line (14.5 × 1.4 + 12) and progress (14 + 3 + 7 + 10.5 × 1.2) less the live sentence and spine they replace. */
export const SKINS_BAND_EXTRA = (14.5 * 1.4 + 12 + 14 + 3 + 7 + 10.5 * 1.2) - (OVERVIEW_SENTENCE_BLOCK + OVERVIEW_SPINE_BLOCK);
/** Brief 47A: the finished skins hero has no progress line. */
/** Brief 217: the kicker row is taller than its text line, so the row starts
 * this far above the shared line and the TEXT lands on it. */
const KICKER_ROW_OFFSET = (OVERVIEW_KICKER_ROW_HEIGHT - OVERVIEW_KICKER_LINE_HEIGHT) / 2;
const notInPlaySpacing = heroBandSpacing(KICKER_ROW_OFFSET);
export const SKINS_PROGRESS_BLOCK = 14 + 3 + 7 + 10.5 * 1.2;

export function PhotoBand({
  title,
  venueName,
  datesString,
  venueImageUrl,
  state,
  tourLabel,
  leader,
  countdown,
  startDay,
  heightPx = OVERVIEW_PHOTO_BAND_HEIGHT,
  onOpen,
  titleRef,
  segments = [],
  footer,
  note,
  kicker,
  figure,
  stateKey,
  afterRound = null,
  delayedRound = null,
  firstTee = null,
  pauseSpine = false,
  skins = null,
}: PhotoBandProps) {
  const { t } = useTranslation('tourhub');
  /* The band paints venueImageUrl as a CSS background, which nothing waits
     on — preload it so the one-load gate holds the reveal until the photo
     can actually paint. Done on load, on error, or when there is no photo. */
  const [photoReady, setPhotoReady] = useState(!venueImageUrl);
  useEffect(() => {
    if (!venueImageUrl) { setPhotoReady(true); return; }
    setPhotoReady(false);
    const img = new Image();
    const done = () => setPhotoReady(true);
    img.onload = done;
    img.onerror = done;
    img.src = venueImageUrl;
    return () => { img.onload = null; img.onerror = null; };
  }, [venueImageUrl]);
  useOverviewBandReady('photoImage', photoReady);
  const venueLine = [venueName, datesString].filter(Boolean).join(' · ');
  const isLive = state.kind === 'live';
  const isSuspended = state.kind === 'suspended';
  /** Live OR suspended: the scores are live scores, so the round and leader stay. */
  const inPlay = isLive || isSuspended;
  const isUpcoming = state.kind === 'upcoming';
  // FINAL is reachable ONLY from `results`; a suspended event can never print it.
  const stateInput = {
    kind: state.kind,
    round: inPlay ? state.round : undefined,
    totalRounds: inPlay ? state.totalRounds : undefined,
    playoff: state.kind === 'results' && state.variant === 'awaiting-playoff', // never RESULTS; no live dot
    startDay: isUpcoming ? startDay : null,
    afterRound,
    delayedRound,
  } as const;
  const stateLabel = heroStateLine(t, stateInput);
  const stateShort = heroStateLineShort(t, stateInput);

  /* THE BAND IS SHORTER by exactly each live-only line this state doesn't
     render — the sentence and the round spine — so finished and upcoming
     heroes keep the live text geometry with no spacer. Live stays 350. */
  const bandHeight = skins ? heightPx + SKINS_BAND_EXTRA - (skins.progress ? 0 : SKINS_PROGRESS_BLOCK) : heightPx
    - (segments.length > 0 ? 0 : OVERVIEW_SENTENCE_BLOCK)
    - (inPlay ? 0 : OVERVIEW_SPINE_BLOCK);

  return (
    <div
      role={onOpen ? 'button' : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={onOpen ? (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(); }
      } : undefined}
      aria-label={onOpen ? title : undefined}
      data-overview-photo-band
      {...HERO_BAND_ATTR}
      data-overview-photo-state={stateKey ?? state.kind}
      data-overview-photo-fallback={venueImageUrl ? undefined : 'true'}
      style={{
        position: 'relative',
        display: 'block',
        width: '100%',
        height: inPlay ? photoBandHeight(bandHeight) : undefined,
        margin: 0,
        /* Brief 217: the section after the band sits over the photo's lower edge. */
        marginBottom: `calc(-1 * ${HERO_PHOTO_OVERHANG})`,
        padding: 0,
        overflow: 'hidden',
        border: 'none',
        borderRadius: 0,
        background: venueImageUrl ? `url("${venueImageUrl}") 50% 55% / cover no-repeat` : COURSE_GRADIENT,
        color: INK,
        fontFamily: FONT,
        textAlign: 'left',
        cursor: onOpen ? 'pointer' : undefined,
      }}
    >
      <PhotoBandFade />
      <div
        data-overview-photo-text
        style={{
          position: inPlay ? 'absolute' : 'relative',
          left: inPlay ? 20 : undefined,
          right: inPlay ? 20 : undefined,
          top: inPlay ? `calc(${HERO_CONTENT_TOP} - ${KICKER_ROW_OFFSET}px)` : undefined,
          margin: inPlay ? undefined : '0 20px',
          paddingTop: inPlay ? undefined : notInPlaySpacing.paddingTop,
          paddingBottom: inPlay ? undefined : notInPlaySpacing.paddingBottom,
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, minWidth: 0 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div data-overview-photo-kicker-row style={{ display: 'flex', minHeight: OVERVIEW_KICKER_ROW_HEIGHT, alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <span data-kicker-short={!skins && kicker == null && stateShort !== stateLabel ? [tourLabel, stateShort].filter(Boolean).join(' · ') : undefined} style={{ ...MASTHEAD_KICKER, color: INK, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><span className="photo-kicker-full">{skins ? skins.kicker : kicker ?? [tourLabel, stateLabel].filter(Boolean).join(' · ')}</span></span>
          </div>
          <h1
            ref={titleRef}
            style={{
              ...MASTHEAD_NAME,
              fontSize: OVERVIEW_TITLE_SIZE,
              lineHeight: OVERVIEW_TITLE_LINE_HEIGHT,
              letterSpacing: 0,
              marginTop: OVERVIEW_TITLE_GAP,
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: 3,
              overflow: 'hidden',
            }}
          >
            {title}
          </h1>
          {venueLine ? <div style={{ ...MASTHEAD_PLACE, marginTop: OVERVIEW_VENUE_GAP, lineHeight: OVERVIEW_VENUE_LINE_HEIGHT }}>{venueLine}</div> : null}
        </div>

        {skins && skins.count != null ? (
          <div data-overview-skins-figure style={{ flex: 'none', maxWidth: 150, alignSelf: 'flex-end', textAlign: 'right' }}>
            {skins.face ? (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: OVERVIEW_FACE_GAP, height: OVERVIEW_FACE_ROW_HEIGHT, alignItems: 'flex-start', lineHeight: 1.5 }}>
                <span data-overview-trio-face style={{ display: 'inline-flex', flex: 'none', border: OVERVIEW.trio.faceBorder, borderRadius: '34%' }}>
                  <SquircleAvatar size={OVERVIEW_FACE_SIZE} srcCandidates={skins.face.candidates} alt={skins.face.name} userId={skins.face.key} hideRing />
                </span>
              </div>
            ) : null}
            <div style={{ ...NUMERIC_STYLE, fontSize: 30, lineHeight: 1, fontWeight: 700, letterSpacing: 0, color: INK }}>{skins.count}</div>
            <div data-overview-leader-name style={{ maxWidth: 150, marginTop: OVERVIEW_LEADER_NAME_GAP, marginLeft: 'auto', fontSize: 9.5, lineHeight: OVERVIEW_LEADER_NAME_LINE_HEIGHT, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: OVERVIEW.trio.caps, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'right' }}>{skins.caps}</div>
          </div>
        ) : null}

        {!skins && inPlay && leader ? (
          <div data-overview-leader-trio style={{ flex: 'none', maxWidth: 150, alignSelf: 'flex-end', textAlign: 'right' }}>
            {leader.faces.length > 0 ? (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: OVERVIEW_FACE_GAP, height: OVERVIEW_FACE_ROW_HEIGHT, alignItems: 'flex-start', lineHeight: 1.5 }}>
                {leader.faces.map((face, i) => (
                  <span key={face.key} data-overview-trio-face style={{ display: 'inline-flex', flex: 'none', border: OVERVIEW.trio.faceBorder, borderRadius: '34%', marginLeft: i > 0 ? -8 : 0 }}>
                    <SquircleAvatar size={OVERVIEW_FACE_SIZE} srcCandidates={face.candidates} alt={face.name} userId={face.key} hideRing />
                  </span>
                ))}
              </div>
            ) : null}
            <div style={{ ...NUMERIC_STYLE, fontSize: 21, lineHeight: 1, fontWeight: 700, letterSpacing: 0, color: getScoreColor(leader.score, 'dark') }}>{fmtScore(leader.score)}</div>
            {leader.caps ? <div data-overview-leader-name style={{ maxWidth: 150, marginTop: OVERVIEW_LEADER_NAME_GAP, marginLeft: 'auto', fontSize: OVERVIEW_LEADER_NAME_SIZE, lineHeight: OVERVIEW_LEADER_NAME_LINE_HEIGHT, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: OVERVIEW.trio.caps, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'right' }}>{leader.caps}</div> : null}
          </div>
        ) : null}

        {!skins && inPlay && !leader && firstTee ? (
          <div data-overview-first-tee style={{ flex: 'none', alignSelf: 'flex-end', textAlign: 'right' }}>
            <div style={{ ...NUMERIC_STYLE, fontSize: 21, lineHeight: 1, fontWeight: 700, color: INK }}>{firstTee}</div>
            <div style={{ marginTop: 4, fontSize: 10, lineHeight: 1.2, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: OVERVIEW.trio.caps }}>{t('overview.hero.firstTee')}</div>
          </div>
        ) : null}

        {!skins && !inPlay && figure ? (
          <div data-overview-recap-figure style={{ flex: 'none', maxWidth: 150, alignSelf: 'flex-end', textAlign: 'right' }}>
            <div style={{ ...NUMERIC_STYLE, fontSize: 21, lineHeight: 1, fontWeight: 700, letterSpacing: 0, color: INK }}>{figure.value}</div>
            <div data-overview-leader-name style={{ maxWidth: 150, marginTop: OVERVIEW_LEADER_NAME_GAP, marginLeft: 'auto', fontSize: OVERVIEW_LEADER_NAME_SIZE, lineHeight: OVERVIEW_LEADER_NAME_LINE_HEIGHT, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: OVERVIEW.trio.caps, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'right' }}>{figure.caps}</div>
          </div>
        ) : null}

        {isUpcoming && countdown.length > 0 ? (
          <div data-overview-countdown style={{ flex: 'none', alignSelf: 'flex-end', textAlign: 'right' }}>
            <div style={{ ...NUMERIC_STYLE, fontSize: 21, lineHeight: 1, fontWeight: 700, color: INK }}>{countdown[0].value}</div>
            <div style={{ marginTop: 4, fontSize: 10, lineHeight: 1.2, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: OVERVIEW.trio.caps }}>{t(`overview.upcomingPlus.${countdown[0].label}`, { count: countdown[0].value })}</div>
          </div>
        ) : null}
        </div>
        {skins ? <p data-overview-photo-situation data-skins-lead style={{ margin: '12px 0 0', fontSize: 14.5, lineHeight: 1.4, fontWeight: 400, color: OVERVIEW_SITUATION_INK }}>{skins.lead}</p> : null}
        {!skins && segments.length > 0 ? <p data-overview-photo-situation style={{ margin: `${OVERVIEW_SENTENCE_MARGIN_TOP}px 0 0`, fontSize: OVERVIEW_SENTENCE_FONT_SIZE, lineHeight: OVERVIEW_SENTENCE_LINE_HEIGHT, fontWeight: 400, color: OVERVIEW_SITUATION_INK }}>
          {segments.map((segment, index) => segment.figure ? <strong key={index} style={{ fontWeight: 700, fontStyle: 'normal', color: 'var(--th-text-primary)', fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum" 1, "kern" 1, "liga" 1' }}>{segment.text}</strong> : <span key={index}>{segment.text}</span>)}
        </p> : null}
        {footer}
        {note ? <p data-overview-situation-note style={{ margin: '4px 0 0', fontSize: 12.5, lineHeight: 1.4, color: OVERVIEW.soft }}>{note}</p> : null}
        {skins?.progress ? <SkinsProgress {...skins.progress} /> : null}
        {!skins && inPlay ? <RoundSpine round={afterRound ?? state.round} between={afterRound != null} totalRounds={state.totalRounds} suspended={pauseSpine && isSuspended} /> : null}
      </div>
    </div>
  );
}

export default PhotoBand;
