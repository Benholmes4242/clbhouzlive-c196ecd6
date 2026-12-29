/** Brief 98 — personal golfer hero, actions, bio, tiles and slim rows. */
import React from 'react';
import { QueryClientContext } from '@tanstack/react-query';
import type { ProMember } from '@/features/pro-verification/proMembersCache';
import { useAmateurSummary, useAmateurHistory } from '@/features/amateur-ranking/useAmateurRanking';
import { rankingMovement } from '@/features/amateur-ranking/rankingTabRules';
import { proKindLabel } from '@/features/pro-verification/proRules';
import { useTranslation } from 'react-i18next';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { ChevronRight } from 'lucide-react';
import { useWhsConnection, useHandicapTrend, useHandicapHistory } from '@/lib/whs/hooks';
import { useHandicapTrend12mo } from '@/hooks/useHandicapTrend12mo';
import { useHandicapChipState } from '@/lib/whs/useHandicapChipState';
import { useHandicapPercentile } from '@/lib/whs/usePercentile';
import { indexWindow, windowSpanLabel } from '@/lib/whs/indexWindow';
import { useProfileRounds } from '@/components/profile/rounds/useProfileRounds';
import { isFullEighteen } from '@/components/profile/rounds/roundPredicates';
import { useProfileClubs } from '@/components/profile/hooks/useProfileClubs';
import { useClubCoverPhoto } from '@/components/profile/hooks/useClubCoverPhoto';
import { useUserTopTenCourses } from '@/hooks/useUserTopTenCourses';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { formatNumber } from '@/i18n/format';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { openExternalUrl } from '@/utils/median/openExternalUrl';
import { HeroPill } from './HeroShell';
import { fitBio } from '@/lib/profile/bioFit';
import { ProfileCoverBand } from './ProfileCoverBand';
import { ProClubKickerSlot } from './ProClubKicker';
import { HeroConnectExample } from './HeroConnectExample';
import { LinkedHandicapNotice } from './LinkedHandicapNotice';
import { glassLines, heroKicker, heroTiles, slimRows, formatProfileIndex } from '@/lib/profile/profile98Rules';
import '@/styles/tour-overview-hybrid.css';
import '@/components/courses/course-detail/coursePageTop82.css';
import '../overview/profile98.css';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export type HeroStat = 'index' | 'rounds' | 'courses' | 'rated' | 'friends' | 'followers';

interface Props {
  userId: string;
  viewerUserId?: string | null;
  displayName: string;
  nameRef?: React.Ref<HTMLHeadingElement>;
  isCreator?: boolean;
  proMember?: ProMember | null;
  ownerFirstName?: string | null;
  ownerGender?: string | null;
  avatarUrl?: string | null;
  region?: string | null;
  isSelf: boolean;
  locked?: boolean;
  hideConnectPrompt?: boolean;
  indexValue: number | null;
  friendsCount?: number | null;
  followersCount?: number | null;
  mutualCount?: number | null;
  socialCountState?: 'ok' | 'loading' | 'error';
  coverUrl?: string | null;
  action?: React.ReactNode;
  coachLine?: React.ReactNode;
  onAvatarTap?: () => void;
  onStatTap: (stat: HeroStat) => void;
  onOpenRound?: (scoreId: string) => void;
  bio?: string | null;
  bioRef?: React.Ref<HTMLDivElement>;
  bioExpanded?: boolean;
  bioOverflows?: boolean;
  onToggleBio?: () => void;
  website?: string | null;
  websiteDisplay?: string | null;
  afterMeta?: React.ReactNode;
  actionsRow?: React.ReactNode;
  onEdit?: () => void;
  onConnect?: () => void;
  showCompareEntry?: boolean;
  onOpenRanking?: () => void;
  postsCount?: number | null;
  playedCount?: number | null;
  ratedCount?: number | null;
  postsSettled?: boolean;
  playedSettled?: boolean;
  ratedSettled?: boolean;
  coachingResults?: { hidden?: true; coached: number; avg_change?: number | null } | null;
  onOpenCoaching?: () => void;
  /** Brief 273: a teaching pro's page has no hero tiles; under the links it goes straight into Coaching. */
  hideTiles?: boolean;
  proGlass?: React.ReactNode;
  /** Brief 227: passed in by the page, so the hero imports no status read. */
  statusLine?: React.ReactNode;
  proTiles?: React.ReactNode;
}

export const BIO_COLLAPSED_LINES = 3;
const BIO_CLAMP: React.CSSProperties = { display: '-webkit-box', WebkitLineClamp: BIO_COLLAPSED_LINES, WebkitBoxOrient: 'vertical', overflow: 'hidden' };

/** Brief 266 — the bio's More sits straight after the dots on its last line.
 *  The page still measures overflow on `bioRef` (the full bio, clamped and
 *  hidden); when it overflows, the visible copy is cut at a word so that
 *  "… More" fits on the third line. Opened, Less ends the last line. */
const HeroBio: React.FC<{ bio: string; bioRef?: React.Ref<HTMLDivElement>; expanded: boolean; overflows: boolean; onToggle?: () => void; moreLabel: string; lessLabel: string }> = ({ bio, bioRef, expanded, overflows, onToggle, moreLabel, lessLabel }) => {
  const fitRef = React.useRef<HTMLDivElement>(null);
  const [cut, setCut] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    if (expanded || !overflows) { setCut(null); return; }
    const el = fitRef.current;
    if (!el) return;
    const run = () => {
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 20;
      const max = lineHeight * BIO_COLLAPSED_LINES + 1;
      const more = document.createElement('span');
      more.className = 'pf98-more';
      more.textContent = moreLabel;
      setCut(fitBio(bio, (candidate) => { el.replaceChildren(document.createTextNode(`${candidate} … `), more); return el.offsetHeight <= max; }));
    };
    run();
    if (typeof ResizeObserver === 'undefined' || !el.parentElement) return;
    const ro = new ResizeObserver(run);
    ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, [bio, expanded, overflows, moreLabel]);
  const toggle = (label: string) => <button type="button" className="pf98-more" data-bio-toggle onClick={onToggle}>{label}</button>;
  if (expanded) {
    return <div className="pf98-bio-wrap"><div ref={bioRef} className="pf98-bio" data-bio-visible>{bio}{' '}{toggle(lessLabel)}</div></div>;
  }
  return (
    <div className="pf98-bio-wrap">
      <div ref={bioRef} className="pf98-bio pf98-bio-measure" aria-hidden="true" style={BIO_CLAMP}>{bio}</div>
      {overflows && <div ref={fitRef} className="pf98-bio pf98-bio-measure" aria-hidden="true" />}
      <div className="pf98-bio" data-bio-visible style={overflows && cut != null ? undefined : BIO_CLAMP}>
        {overflows ? <>{cut ?? bio}<span className="pf98-bio-ell"> … </span>{toggle(moreLabel)}</> : bio}
      </div>
    </div>
  );
};

const ExternalGlyph = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5" />
  </svg>
);

const flattenActions = (children: React.ReactNode): React.ReactNode[] => React.Children.toArray(children).flatMap((child) =>
  React.isValidElement(child) && child.type === React.Fragment
    ? flattenActions((child.props as { children: React.ReactNode }).children)
    : [child],
);

const ActionsRow: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const items = flattenActions(children).filter(Boolean);
  if (!items.length) return null;
  const columns = items.length === 3 ? '1fr 1fr 44px' : items.length === 4 ? '1fr 1fr 1fr 44px' : `repeat(${items.length},minmax(0,1fr))`;
  return <div className="pf98-actions" data-pf98-actions="" data-pf98-action-count={items.length} style={{ gridTemplateColumns: columns }}>{items}</div>;
};

export const ProfileHero: React.FC<Props> = ({
  userId, viewerUserId, displayName, nameRef, isCreator = false, proMember,
  ownerFirstName: _ownerFirstName, ownerGender: _ownerGender, avatarUrl, region, isSelf,
  locked = false, hideConnectPrompt = false, indexValue, friendsCount, followersCount,
  mutualCount, socialCountState = 'ok', coverUrl, coachLine, onAvatarTap, onStatTap,
  bio, bioRef, bioExpanded = false, bioOverflows = false, onToggleBio, website,
  websiteDisplay, afterMeta, onEdit, onConnect, actionsRow, onOpenRanking,
  postsCount, playedCount, ratedCount, postsSettled = false, playedSettled = false, ratedSettled = false,
  coachingResults, onOpenCoaching, hideTiles = false, proGlass, proTiles, statusLine,
}) => {
  const { t } = useTranslation('profile');
  const { data: connection } = useWhsConnection(userId);
  const { data: trend } = useHandicapTrend(connection?.id);
  const trend12 = useHandicapTrend12mo(connection?.id);
  const { data: history } = useHandicapHistory(connection?.id, 'all');
  const { homeClub } = useProfileClubs(userId, viewerUserId ?? undefined);
  const { topTen } = useUserTopTenCourses(userId);
  const chip = useHandicapChipState(userId);
  const viewerChip = useHandicapChipState(!isSelf && viewerUserId ? viewerUserId : undefined);
  const { data: percentile } = useHandicapPercentile(isSelf ? userId : undefined);
  const roundsQ = useProfileRounds(userId);
  const amateurSummary = useAmateurSummary(userId, !proMember);
  const amateurHistory = useAmateurHistory(userId, !proMember && amateurSummary.isSuccess && !!amateurSummary.data);
  const amateurRank = !proMember && amateurSummary.isSuccess ? amateurSummary.data?.rank : null;
  const amateurMovement = amateurHistory.isSuccess ? rankingMovement(amateurHistory.data ?? [])?.thisWeek : null;

  const topCourse = React.useMemo(() => [...(topTen ?? [])].sort((a, b) => a.position - b.position)[0] ?? null, [topTen]);
  const clubId = !coverUrl && homeClub && UUID_RE.test(homeClub.id) ? homeClub.id : null;
  const clubCover = useClubCoverPhoto(clubId);
  const cover = coverUrl || clubCover.coverPhoto || (clubId && clubCover.isLoading ? null : topCourse?.thumbnail_image || null);
  const win90 = React.useMemo(() => indexWindow(history, 90), [history]);
  const shortDelta = win90.pts.length >= 2 ? Math.round(win90.net * 10) / 10 : null;
  const span90 = windowSpanLabel(win90);
  const allPoints = React.useMemo(() => (history ?? []).filter((point) => Number.isFinite(Number(point.handicap_index))), [history]);
  const lowestPoint = allPoints.length ? allPoints.reduce((low, point) => Number(point.handicap_index) < Number(low.handicap_index) ? point : low, allPoints[0]) : null;
  const lowestIndex = lowestPoint ? Number(lowestPoint.handicap_index) : null;
  const shownIndex = indexValue ?? trend?.current ?? null;
  const showIndexBlocks = !locked && !proMember && chip.settled && chip.connected;
  const showConnectCard = !locked && !proMember && chip.settled && !chip.linked && isSelf && !hideConnectPrompt;
  const showLinkedNotice = !locked && !proMember && chip.settled && chip.linked && !chip.connected && isSelf;
  const lines = glassLines({
    isSelf, shortDelta, shortDirection: win90.direction, shortSpan: span90,
    longDelta: trend12.delta, longDirection: trend12.direction, lowestIndex,
  });

  const tap = (stat: HeroStat) => () => {
    analyticsEvents.track('profile_hero_stat_tap', { stat });
    onStatTap(stat);
  };
  const socialFig = (value: number | null | undefined) => socialCountState === 'ok' && value != null ? formatNumber(value) : null;
  const friendsFig = socialFig(friendsCount);
  const followersFig = socialFig(followersCount);
  const mutualFig = !isSelf ? socialFig(mutualCount) : null;
  const socialParts = [
    friendsFig != null ? { key: 'friends', node: <button type="button" onClick={tap('friends')}><b>{friendsFig}</b> {t('hero.friendsLower', 'friends')}</button> } : null,
    followersFig != null ? { key: 'followers', node: <button type="button" onClick={tap('followers')}><b>{followersFig}</b> {t('hero.followersLower', 'followers')}</button> } : null,
    mutualFig != null ? { key: 'mutual', node: <span><b>{mutualFig}</b> {t('hero.mutualLower', 'mutual')}</span> } : null,
  ].filter(Boolean) as Array<{ key: string; node: React.ReactNode }>;
  const socialLine = socialParts.length ? <div className="pf98-social">{socialParts.map((part, index) => <React.Fragment key={part.key}>{index > 0 && <span className="pf98-social-sep">·</span>}{part.node}</React.Fragment>)}</div> : null;
  const kicker = heroKicker({ homeClubName: homeClub?.name, location: region, isSelf, proKind: proMember?.pro_kind, proClub: proMember?.pro_club, proTour: proMember?.pro_tour });
  /* Brief 215: only the optional child owns the query. Standalone hero renders
     have no query provider and keep the original kicker without throwing. */
  const listsClub = proMember?.pro_kind === 'teaching_pro' || proMember?.pro_kind === 'tour_pro';
  const hasQueryClient = React.useContext(QueryClientContext) != null;
  const kickerNode: React.ReactNode = listsClub && hasQueryClient
    ? <ProClubKickerSlot userId={userId} proKind={proMember?.pro_kind} proTour={proMember?.pro_tour} fallback={kicker} />
    : kicker;

  const rows = roundsQ.isSuccess ? roundsQ.data ?? [] : [];
  const tiles = heroTiles({
    showIndex: showIndexBlocks, isSelf, rounds: rows.map((round) => ({
      play_date: round.play_date, gross_score: round.gross_score, course_name: round.course_name,
      fullEighteen: isFullEighteen(round),
    })),
    roundsCount: roundsQ.isSuccess ? rows.length : null, memberIndex: shownIndex,
    viewerIndex: viewerChip.connected ? viewerChip.trend?.current ?? null : null,
    lowestIndex, lowestIndexDate: lowestPoint?.observed_at ?? null,
    currentYear: Number(new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'Europe/London' }).format(new Date())),
    percentile, postsCount, playedCount, ratedCount, postsSettled, playedSettled, ratedSettled,
    coachingResults: proMember?.pro_kind === 'teaching_pro' && viewerUserId ? coachingResults : null,
  });
  const ranking = slimRows({ amateurRank, amateurMovement })[0];
  const proDescriptor = proMember && proMember.pro_kind !== 'teaching_pro' && proMember.pro_kind !== 'tour_pro'
    ? `${proKindLabel(proMember.pro_kind)}${proMember.pro_club ? ` · ${proMember.pro_club}` : ''}` : null;

  const glass = showIndexBlocks ? (
    <div className="ov48-glass pf98-glass" data-pf98-index-glass>
      <div className="ov48-glass-left"><div className="ov48-glass-copy">
        <div className="ov48-glass-label">{t('hero.handicapIndex', 'Handicap index')}</div>
        {lines.line && <div className="ov48-glass-name">
          {lines.lineAccent ? <><span className={`pf98-delta-${lines.lineTone}`}>{lines.lineAccent}</span>{' '}{lines.lineRest}</> : lines.line}
        </div>}
        {lines.subline && <div className="ov48-glass-sub">{lines.subline}</div>}
      </div></div>
      <div className="ov48-glass-figure">{shownIndex != null ? formatProfileIndex(shownIndex) : '—'}<span className="ov48-glass-unit">{t('hero.index', 'Index')}</span></div>
    </div>
  ) : showConnectCard ? <HeroConnectExample t={t} onConnect={onConnect} />
    : showLinkedNotice ? <LinkedHandicapNotice provider={chip.connection?.provider} appearance="glass" /> : null;

  return (
    <div className="pf98" data-hero-wrap="">
      <ProfileCoverBand coverUrl={cover} onAvatarTap={onAvatarTap} displayName={displayName} nameRef={nameRef}
        isCreator={isCreator} isPro={!!proMember} badgeUserId={userId}
        subline={kickerNode}
        socialLine={socialLine} statusLine={statusLine} glass={proGlass ?? glass}
        avatar={<SquircleAvatar size={56} src={avatarUrl ?? undefined} alt={displayName} userId={userId} hideRing className="w-full h-full" />} />

      {actionsRow && <ActionsRow>{actionsRow}</ActionsRow>}
      {!locked && <>
        {bio ? <HeroBio bio={bio} bioRef={bioRef} expanded={bioExpanded} overflows={bioOverflows} onToggle={onToggleBio}
          moreLabel={t('hero.more', 'More')} lessLabel={t('hero.less', 'Less')} /> : isSelf ? (
          <button type="button" className="pf98-add-bio" onClick={onEdit}>{t('hero.addBio', '+ Add a bio')}</button>
        ) : null}
        {website && <div className="pf98-meta">
          <button type="button" className="pf98-website" onClick={() => openExternalUrl(website)}><ExternalGlyph /><span>{websiteDisplay ?? website}</span></button>
        </div>}
        {afterMeta}

        {hideTiles ? null : proTiles ?? <div className="ov48-tiles pf98-tiles" data-pf98-hero-tiles>
          {tiles.map((tile) => {
            const isCoachTile = tile.id === 'coached' || tile.id === 'coachChange';
            const content = <>{isCoachTile && <span className="coach108-tile-arrow" aria-hidden>›</span>}<b className={tile.coachTone ? `coach-change-${tile.coachTone}` : tile.amber ? 'pf98-amber' : undefined}>{tile.value}</b><span className="ov48-tile-label">{tile.label}</span>
              {(tile.caption || tile.captionViewerIndex) && <small className="pf98-tile-caption">{tile.caption}{tile.captionViewerIndex && <span className="pf98-amber">{tile.captionViewerIndex}</span>}</small>}</>;
            return isCoachTile ? <button type="button" key={tile.id} className="ov48-tile pf98-tile pf98-coach-tile" onClick={onOpenCoaching}>{content}</button> : tile.tappable ? <button type="button" key={tile.id} className="ov48-tile pf98-tile" onClick={tap('rounds')}>{content}</button>
              : <div key={tile.id} className="ov48-tile pf98-tile">{content}</div>;
          })}
        </div>}

        {ranking && <button type="button" className="cp82-members pf98-slim" aria-label={`World amateur ranking ${amateurRank}. Open the Ranking tab`} onClick={onOpenRanking}>
          <span className="cp82-members-text pf98-slim-text"><b>#{amateurRank?.toLocaleString('en-GB')}</b> World amateur ranking {ranking.movement && <span className={`pf98-slim-move ${ranking.tone === 'up' ? 'pf98-slim-up' : ranking.tone === 'down' ? 'pf98-slim-down' : ''}`}>{ranking.movement}</span>}</span>
          <ChevronRight size={14} className="cp82-members-chevron" />
        </button>}
        {coachLine && <div className="cp82-members pf98-slim pf98-coach-shell">{coachLine}<ChevronRight size={14} className="cp82-members-chevron" /></div>}
        {proDescriptor && <div className="cp82-members pf98-slim"><span className="cp82-members-text pro-hero-descriptor">{proDescriptor}</span></div>}
      </>}
    </div>
  );
};

export { HeroPill };
export default ProfileHero;
