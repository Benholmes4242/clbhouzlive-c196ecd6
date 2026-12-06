/** CB108: club profile section 6, "From the club". Last on a club page.
 * The club's posts render through the existing PostsTabContent in the
 * mediaFirst FeedCard layout, full bleed, with no filter chip. The count
 * reads useBusinessPostsCount and is hidden at 0 or unknown. Empty states:
 * a team member who can post (hero + gate) sees the Post pill; everyone else
 * sees the follow invitation.
 */
import { SECTION_EYEBROW } from '@/lib/tokens/type';
import PostsTabContent from '@/components/posts-tab/PostsTabContent';
import { courseActivityClubName } from '@/features/courses/_shared/courseLabel';
import { scrollElementIntoView } from '@/lib/getScrollParent';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';

const INK = '#F8FAFC';

/** Shared chrome-cleared landing for the Brief 110/115 hero figures. */
export function scrollBusinessSectionIntoView(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;height:0;padding-top:max(env(safe-area-inset-top, 0px), 47px);visibility:hidden';
  document.body.appendChild(probe);
  const offset = probe.getBoundingClientRect().height || parseFloat(getComputedStyle(probe).paddingTop) || 47;
  probe.remove();
  scrollElementIntoView(el, { offset, behavior: 'smooth' });
}

/** CB119 — the hero Posts figure lands here below the top chrome, like the nearby card. */
export function scrollToBusinessFeed() {
  scrollBusinessSectionIntoView('[data-club-feed]');
}

/** CB119: optional title / emptyName default to the club output. Non-clubs
 * pass "From {name}" (one line, ellipsis) and the full business name; Brief 24B B4 lockedMessage replaces Post for a not-live club's team. */
export function ClubFromTheClub({ businessId, businessName, postsCount, isOwner, onPost, title, emptyName, lockedMessage, kicker }: {
  businessId: string; businessName: string; postsCount?: number | null; isOwner: boolean; onPost?: () => void;
  title?: string; emptyName?: string; lockedMessage?: string; kicker?: string;
}) {
  const { t } = useTranslation(); const [showAll, setShowAll] = useState(false);
  const heading = title ?? 'From the club';
  if (kicker !== undefined) {
    const n = postsCount ?? 0;
    const empty110 = <div data-club-feed-empty>
      <p className="biz110-lead">{lockedMessage ? <span data-club-feed-locked>{lockedMessage}</span> : t(onPost ? 'business.posts.emptyTeam110' : 'business.posts.emptyVisitor110', { defaultValue: onPost ? "Your first post shows here and in your followers' Clubhouse feeds." : 'Nothing posted yet. Follow, and their first post lands in your Clubhouse feed.' })}</p>
      {onPost && <button type="button" className="biz110-post" data-club-feed-post onClick={onPost}>{t('business.posts.post', { defaultValue: 'Post' })}</button>}
    </div>;
    return <section data-club-feed className="biz110-section" aria-label={heading}>
      <div className="biz110-posts-head" data-club-feed-title><Head86 kicker={n > 0 ? `${kicker} · ${n}` : kicker} title={heading} /><span data-club-feed-count hidden>{n}</span></div>
      <PostsTabContent actorType="business" actorId={businessId} isOwnProfile={isOwner} businessName={businessName} layout="mediaFirst" hideFilter emptyOverride={empty110} previewCount={showAll ? undefined : 6} />
      {n > 6 && !showAll && <button type="button" className="biz110-see-all" data-biz110-see-all onClick={() => setShowAll(true)}>{t('business.posts.seeAll110', { count: n, defaultValue: `See all ${n} posts` })}</button>}
    </section>;
  }
  const empty = (
    <div data-club-feed-empty style={{ background: '#17171B', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: 16, margin: '0 16px 14px' }}>
      <div style={{ fontSize: 14, lineHeight: 1.45, color: 'rgba(248,250,252,0.62)' }}>
        {lockedMessage ? <span data-club-feed-locked="">{lockedMessage}</span> : onPost
          ? "Your first post shows here and in your followers' Clubhouse feeds."
          : `${emptyName ?? courseActivityClubName(businessName)} hasn't posted yet. Follow to see the first one in your Clubhouse feed.`}
      </div>
      {onPost && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" data-club-feed-post onClick={onPost}
            style={{ display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 14px', borderRadius: 999, fontSize: 13.5, fontWeight: 600,
              background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', color: INK, whiteSpace: 'nowrap', cursor: 'pointer' }}>
            Post
          </button>
        </div>
      )}
    </div>
  );
  return (
    <section data-club-feed aria-label={heading}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '26px 18px 12px' }}>
        <span data-eyebrow="club-from-the-club-1" style={{ ...SECTION_EYEBROW, color: INK, ...(title !== undefined ? { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } : {}) }} data-club-feed-title={title !== undefined ? "" : undefined}>{heading}</span>
        {!!postsCount && postsCount > 0 && (
          <span data-club-feed-count style={{ ...(title !== undefined ? { flex: 'none', marginLeft: 12 } : {}), fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', lineHeight: 1, color: 'rgba(248,250,252,0.42)' }}>
            {postsCount === 1 ? '1 post' : `${postsCount} posts`}
          </span>
        )}
      </div>
      <PostsTabContent actorType="business" actorId={businessId} isOwnProfile={isOwner} businessName={businessName}
        layout="mediaFirst" hideFilter emptyOverride={empty} />
    </section>
  );
}
