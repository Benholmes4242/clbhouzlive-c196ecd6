/** Brief 110: non-club hero composes ProfileCoverBand and pf98 classes.
 * Brief 115: optional club-only slots/actions reuse that exact geometry; with
 * no club props, the non-club markup and behaviour are unchanged.
 */
import { useEffect, useRef, useState, type ReactElement, type ReactNode, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, MessageCircle, MoreHorizontal, Plus } from 'lucide-react';
import { ProfileCoverBand } from '@/components/profile/hero/ProfileCoverBand';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { formatCoachChange, type CoachResults } from '@/features/coach/contracts';
import { coachChangeTone } from '@/features/coach/coaching108Rules';
import { LockBadge } from '@/components/business/hero/ClubProfileHero';
import '@/features/coach/coach.css';

export interface ClubHeroTeam {
  onYourCourses?: () => void;
  onInsights?: () => void;
  onPost?: () => void;
  onEdit?: () => void;
  canPost?: boolean;
  listingLocked?: boolean;
}

interface Props {
  name: string; nameRef?: Ref<HTMLHeadingElement>; logoUrl?: string | null; coverUrl?: string | null;
  verified?: boolean; placeLine: string; onAvatarTap: () => void; followers: number; posts: number;
  onFollowers: () => void; onPosts: () => void; isFollowing: boolean; onFollowToggle: () => void;
  secondAction?: { label: string; arrow: boolean; onTap: () => void } | null;
  onMessage: () => void; messageDisabled?: boolean;
  renderMore: (trigger: ReactElement) => ReactElement;
  team?: { onInsights?: () => void; onPost?: () => void; onEdit?: () => void } | null;
  about?: string | null; coachingResults?: CoachResults | null; onOpenCoaching: () => void;
  /** Club-only: rating glass, analytical tiles, team row and Tee times cell. */
  glass?: ReactNode;
  tiles?: ReactNode;
  clubTeam?: ClubHeroTeam | null;
  soonAction?: { label: string; onTap: () => void } | null;
  /** Brief 247 §4: the club's course line, built by the page from the course status feature. */
  courseLine?: ReactNode;
}

export function BusinessProfileHero({
  name, nameRef, logoUrl, coverUrl, verified, placeLine, onAvatarTap, followers, posts,
  onFollowers, onPosts, isFollowing, onFollowToggle, secondAction, onMessage, messageDisabled,
  renderMore, team, about, coachingResults, onOpenCoaching, glass, tiles: clubTiles,
  clubTeam, soonAction, courseLine,
}: Props) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false); const [overflow, setOverflow] = useState(false);
  const bio = useRef<HTMLDivElement>(null); const [brokenLogo, setBrokenLogo] = useState(false);
  useEffect(() => setBrokenLogo(false), [logoUrl]);
  useEffect(() => {
    const el = bio.current; if (!el) { setOverflow(false); return; }
    const check = () => { if (!expanded) setOverflow(el.scrollHeight > el.clientHeight + 1); };
    check(); if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(check); observer.observe(el); return () => observer.disconnect();
  }, [about, expanded]);
  const isClub = soonAction !== undefined;
  const coachingTiles = coachingResults && coachingResults.hidden !== true && coachingResults.coached >= 1 ? coachingResults : null;
  const social = [followers > 0 ? { id: 'followers', value: followers, label: t('business.hero.followersLower', { defaultValue: 'followers' }), tap: onFollowers } : null,
    !isClub && !coachingTiles && posts > 0 ? { id: 'posts', value: posts, label: t('business.hero.postsLower', { defaultValue: 'posts' }), tap: onPosts } : null].filter(p => p !== null);
  const actions = team ? [team.onInsights ? { id: 'insights', label: t('business.hero.insights', { defaultValue: 'Insights' }), tap: team.onInsights } : null,
    team.onPost ? { id: 'post', label: t('business.hero.post', { defaultValue: 'Post' }), tap: team.onPost } : null,
    team.onEdit ? { id: 'edit', label: t('business.hero.edit', { defaultValue: 'Edit' }), tap: team.onEdit } : null].filter(p => p !== null) : [];
  const clubTextCells = clubTeam ? Number(!!clubTeam.onYourCourses && !clubTeam.listingLocked) + Number(!!clubTeam.onInsights && !clubTeam.listingLocked) : 0;
  const clubIconCells = clubTeam ? Number(!!clubTeam.canPost) + 1 : 0;
  const clubGrid = clubTeam ? `${clubTextCells ? `repeat(${clubTextCells},minmax(0,1fr)) ` : ''}${clubIconCells ? `repeat(${clubIconCells},44px)` : ''}` : undefined;

  return <div className="pf98 biz110-hero" data-biz110-hero data-hero-wrap="">
    <ProfileCoverBand displayName={name} nameRef={nameRef} verified={verified === true} coverUrl={coverUrl ?? null} subline={placeLine || null} onAvatarTap={onAvatarTap}
      avatar={logoUrl && !brokenLogo ? <img className="biz110-logo" src={logoUrl} alt="" onError={() => setBrokenLogo(true)} /> : <span className="biz110-initials">{getInitialsFromName(name)}</span>}
      socialLine={social.length ? <div className="pf98-social" data-biz110-social>{social.map((part, i) => <span key={part.id}>{i > 0 && <span className="pf98-social-sep">·</span>}<button type="button" data-biz110-stat={part.id} onClick={part.tap}><b>{part.value.toLocaleString('en-GB')}</b> {part.label}</button></span>)}</div> : null}
      statusLine={courseLine} glass={glass} />
    {clubTeam ? <div className="pf98-actions biz110-actions biz110-team club115-actions" data-biz110-actions data-club115-actions="team" style={{ gridTemplateColumns: clubGrid }}>
      {!!clubTeam.onYourCourses && !clubTeam.listingLocked && <button type="button" className="pf98-action pf98-action-solid" data-biz110-action="your-courses" onClick={clubTeam.onYourCourses}>
        <span className="club115-courses-full">{t('business.clubHero.yourCourses', { defaultValue: 'Your courses' })}</span><span className="club115-courses-short">{t('business.clubHero.courses', { defaultValue: 'Courses' })}</span>
      </button>}
      {!!clubTeam.onInsights && !clubTeam.listingLocked && <button type="button" className="pf98-action" data-biz110-action="insights" data-insights-pill onClick={clubTeam.onInsights}>{t('business.hero.insights', { defaultValue: 'Insights' })}</button>}
      {clubTeam.canPost && (clubTeam.listingLocked ? <button type="button" className="pf98-action pf98-action-dots club115-locked" data-biz110-action="post" data-locked-action="post" aria-label={t('business.hero.post', { defaultValue: 'Post' })} disabled aria-disabled="true"><Plus size={18} /><LockBadge /></button>
        : <button type="button" className="pf98-action pf98-action-dots" data-biz110-action="post" aria-label={t('business.hero.post', { defaultValue: 'Post' })} onClick={clubTeam.onPost}><Plus size={18} /></button>)}
      {renderMore(<button type="button" className="pf98-action pf98-action-dots" data-biz110-action="more" aria-label={t('business.hero.moreOptions', { defaultValue: 'More options' })}><MoreHorizontal size={18} /></button>)}
    </div> : <div className={`pf98-actions biz110-actions${team ? ' biz110-team' : secondAction || soonAction ? '' : ' biz110-no-action'}${isClub ? ' club115-actions' : ''}`} data-biz110-actions data-biz110-team={team ? actions.length : undefined} data-club115-actions={isClub ? 'visitor' : undefined}>
      {team ? actions.map(action => <button key={action.id} type="button" className={`pf98-action${action.id === 'insights' ? ' pf98-action-solid' : ''}`} data-biz110-action={action.id} onClick={action.tap}>{action.label}</button>) : <>
        <button type="button" className={`pf98-action ${isFollowing ? 'pf98-action-following' : 'pf98-action-solid'}`} data-biz110-action="follow" onClick={onFollowToggle}>{isFollowing && <Check size={15} />}{t(isFollowing ? 'business.hero.following' : 'business.hero.follow', { defaultValue: isFollowing ? 'Following' : 'Follow' })}</button>
        {secondAction && <button type="button" className="pf98-action" data-biz110-action="business" onClick={secondAction.onTap}>{secondAction.label}{secondAction.arrow && <span className="biz110-arrow" aria-hidden>↗</span>}</button>}
        {soonAction && <button type="button" className="pf98-action club115-tee" data-biz110-action="business" data-tee-soon onClick={soonAction.onTap}><span>{soonAction.label}</span><span className="club115-soon" data-soon-tag>{t('business.clubHero.soon', { defaultValue: 'SOON' })}</span></button>}
        <button type="button" className="pf98-action biz110-message" data-biz110-action="message" aria-label={t('business.hero.message', { defaultValue: 'Message' })} disabled={messageDisabled} onClick={onMessage}><MessageCircle size={18} /></button>
      </>}
      {renderMore(<button type="button" className="pf98-action pf98-action-dots" data-biz110-action="more" aria-label={t('business.hero.moreOptions', { defaultValue: 'More options' })}><MoreHorizontal size={18} /></button>)}
    </div>}
    {about && <><div ref={bio} className={`pf98-bio${expanded ? '' : ' biz110-bio-clamped'}`}>{about}</div>{(overflow || expanded) && <div className="pf98-meta"><button type="button" className="pf98-more" onClick={() => setExpanded(v => !v)}>{t(expanded ? 'business.hero.less' : 'business.hero.more', { defaultValue: expanded ? 'Less' : 'More' })}</button></div>}</>}
    {clubTiles ?? (coachingTiles && <div className="ov48-tiles pf98-tiles" data-biz110-tiles>
      <button type="button" className="ov48-tile pf98-tile pf98-coach-tile" data-coach-tile="coached" onClick={onOpenCoaching}><span className="coach108-tile-arrow" aria-hidden>›</span><b>{coachingTiles.coached}</b><span className="ov48-tile-label">{t('business.hero.golfers', { defaultValue: 'Golfers' })}</span><small className="pf98-tile-caption">{t('business.hero.coached', { defaultValue: 'Coached' })}</small></button>
      <button type="button" className="ov48-tile pf98-tile pf98-coach-tile" data-coach-tile="change" onClick={onOpenCoaching}><span className="coach108-tile-arrow" aria-hidden>›</span><b className={`coach-change-${coachChangeTone(coachingTiles.avg_change)}`}>{coachingTiles.avg_change == null ? '—' : formatCoachChange(coachingTiles.avg_change)}</b><span className="ov48-tile-label">{t('business.hero.avgChange', { defaultValue: 'Avg change' })}</span><small className="pf98-tile-caption">{t('business.hero.handicap', { defaultValue: 'Handicap' })}</small></button>
      <button type="button" className="ov48-tile pf98-tile" data-biz110-stat="posts" onClick={onPosts}><b>{posts}</b><span className="ov48-tile-label">{t('business.hero.posts', { defaultValue: 'Posts' })}</span></button>
    </div>)}
  </div>;
}
