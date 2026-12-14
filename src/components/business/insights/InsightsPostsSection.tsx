/**
 * CB85 / Brief 194 §4 — "Your posts". Draws nothing until the post-reach read
 * settles and nothing if it fails; period switches keep the previous card.
 * Rows render exactly in the server's order; bars are relative to posts[0].
 * The card also holds what were the Engagement card and the Followers inset:
 * tiles from the engagement and followers reads, shown only when the list
 * reached someone. A failed secondary read drops only its own tile(s).
 */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber, formatDayMonthShortGB, formatDayMonthYearShortGB } from '@/i18n/format';
import { stripMentionMarkup } from '@/lib/mentions/format';
import { useBusinessPostReach, type BusinessPostReach, type PostReachRow } from '@/hooks/useBusinessPostReach';
import { useBusinessEngagement, type BusinessEngagement } from '@/hooks/useBusinessEngagement';
import { useBusinessFollowers, type BusinessFollowers } from '@/hooks/useBusinessFollowers';
import { ratioOf } from './InsightsEngagementSection';
import { Kicker, Tile, bolded } from './insightsUi';

export const POSTS_FOLD = 4;
export const BAR_MIN_PCT = 2;

type K = (key: string, o?: Record<string, unknown>) => string;

export type PostsTitleKind = 'outsized' | 'best' | 'none' | 'nothing';
export function postsTitleKind(posts: PostReachRow[]): PostsTitleKind {
  const r = posts.filter(p => p.reached > 0);
  if (posts.length === 0) return 'nothing';
  if (r.length === 0) return 'none';
  if (r.length >= 2 && r[0].reached > r.slice(1).reduce((a, p) => a + p.reached, 0)) return 'outsized';
  return 'best';
}

export type FoldKind = 'all-zero' | 'none-zero' | 'mixed';
export function foldKind(hidden: PostReachRow[]): FoldKind {
  const z = hidden.filter(p => p.reached === 0).length;
  return z === hidden.length ? 'all-zero' : z === 0 ? 'none-zero' : 'mixed';
}

export function postDate(iso: string, now = new Date()): string {
  try {
    const d = new Date(iso);
    return d.getFullYear() === now.getFullYear() ? formatDayMonthShortGB(d) : formatDayMonthYearShortGB(d);
  } catch { return iso; }
}

export function barPct(reached: number, top: number): number {
  if (top <= 0) return 0;
  return Math.max(BAR_MIN_PCT, (reached / top) * 100);
}

/** Brief 194 §4 — written before the selected period began. */
export function isOlderPost(createdAt: string, days: number, now = Date.now()): boolean {
  return new Date(createdAt).getTime() < now - days * 24 * 60 * 60 * 1000;
}

/** A settled secondary read: its data, or null when it failed. undefined = still loading. */
export type Settled<T> = T | null | undefined;

const Row = ({ p, i, top, days, k, onOpen }: { p: PostReachRow; i: number; top: number; days: number; k: K; onOpen: (id: string) => void }) => {
  const preview = stripMentionMarkup(p.preview ?? '').trim();
  const older = isOlderPost(p.created_at, days);
  const meta = [
    postDate(p.created_at),
    older ? k('olderPost') : null,
    p.likes > 0 ? k('likes', { count: p.likes, n: formatNumber(p.likes) }) : null,
    p.comments > 0 ? k('comments', { count: p.comments, n: formatNumber(p.comments) }) : null,
    p.not_following > 0 ? k('notFollowing', { count: p.not_following, n: formatNumber(p.not_following) }) : null,
  ].filter(Boolean).join(' · ');
  return (
    <button
      type="button"
      className="ins-prow"
      data-post-row={p.post_id}
      data-zero={p.reached === 0 || undefined}
      data-older={older || undefined}
      onClick={() => onOpen(p.post_id)}
    >
      <span className="ins-rk">{i + 1}</span>
      <span className="ins-pm">
        <b data-empty-preview={!preview || undefined}>{preview || k('noCaption')}</b>
        <span data-meta>{meta}</span>
        {p.reached > 0 && (
          <span className="ins-pbar"><i data-bar style={{ width: `${barPct(p.reached, top)}%` }} /></span>
        )}
      </span>
      <span className="ins-pc" data-count={p.reached}>{formatNumber(p.reached)}</span>
    </button>
  );
};

const Tiles = ({ engagement, followers, k }: { engagement: Settled<BusinessEngagement>; followers: Settled<BusinessFollowers>; k: K }) => {
  // Nothing until the engagement read settles; nothing when it reached nobody.
  if (engagement === undefined) return null;
  if (engagement && engagement.reached <= 0) return null;
  const ratio = engagement ? ratioOf(engagement.engaged, engagement.reached) : null;
  const ratioText = !ratio ? '' : ratio.kind === 'half' ? k('ratioHalf') : k(ratio.kind === 'exact' ? 'ratioExact' : 'ratioAbout', { n: ratio.n });
  const sawTile = !!followers && followers.followers > 0;
  const count = (engagement ? 2 : 0) + (sawTile ? 1 : 0);
  if (count === 0) return null;
  return (
    <div className="ins-tiles" data-tiles data-count={count}>
      {engagement && (
        <>
          <Tile id="reached" figure={formatNumber(engagement.reached)} value={engagement.reached} label={k('tileReached')} />
          <Tile
            id="engaged" figure={formatNumber(engagement.engaged)} value={engagement.engaged}
            label={<span data-ratio={ratio ? ratio.kind : 'none'} data-ratio-n={ratio && ratio.kind !== 'half' ? ratio.n : undefined} style={{ display: 'inline', margin: 0 }}>{k('tileEngaged')}{ratioText}</span>}
          />
        </>
      )}
      {sawTile && followers && (
        <Tile id="followers-saw" figure={formatNumber(followers.reached)} value={followers.reached} label={<span data-followers={followers.followers} style={{ display: 'inline', margin: 0 }}>{k('tileFollowersSaw', { count: followers.followers, n: formatNumber(followers.followers) })}</span>} />
      )}
    </div>
  );
};

export const PostsCard = ({ d, days, k, canWrite, onPost, onOpen, engagement, followers }: {
  d: BusinessPostReach; days: number; k: K; canWrite: boolean; onPost: () => void; onOpen: (id: string) => void;
  engagement: Settled<BusinessEngagement>; followers: Settled<BusinessFollowers>;
}) => {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [days]);
  const { posts } = d;
  const kind = postsTitleKind(posts);
  const top = posts[0]?.reached ?? 0;
  const never = kind === 'nothing' && !d.last_post;
  const title =
    kind === 'outsized' ? k('titleOutsized')
      : kind === 'best' ? k('titleBest', { count: top, n: formatNumber(top) })
        : kind === 'none' ? k('titleNone', { count: posts.length, n: formatNumber(posts.length) })
          : never ? k('titleNever') : k(`titleNothing_${days}`);
  const hidden = posts.slice(POSTS_FOLD);
  const shown = open ? posts : posts.slice(0, POSTS_FOLD);
  const z = hidden.filter(p => p.reached === 0).length;
  const fk = foldKind(hidden);
  const foldText = fk === 'all-zero'
    ? k('foldAllZero', { count: hidden.length, n: formatNumber(hidden.length) })
    : fk === 'none-zero'
      ? k('foldNoneZero', { count: hidden.length, n: formatNumber(hidden.length) })
      : k('foldMixed', { n: formatNumber(hidden.length), z: formatNumber(z) });

  return (
    <section className="ins-card" data-card="posts" data-title={kind} data-never={never || undefined}>
      <Kicker left={k('kicker')} right={kind !== 'nothing' ? <span data-kicker-right>{k('reachedLabel')}</span> : undefined} />
      <h3 className="ins-title">{title}</h3>
      {kind === 'nothing' ? (
        <>
          {never ? (
            <p className="ins-line2" data-line="never">{k('neverLine')}</p>
          ) : d.last_post && (
            <p className="ins-line2" data-last-reached={d.last_post.reached}>
              {bolded(d.last_post.reached === 0
                ? k('lastZero', { date: postDate(d.last_post.created_at) })
                : k('lastReached', { count: d.last_post.reached, n: formatNumber(d.last_post.reached), date: postDate(d.last_post.created_at) }))}
            </p>
          )}
          {/* Brief 194 §8 — the page's one post button when somebody has seen you. */}
          {canWrite && (
            <button type="button" className="ins-ghost" data-post-button="write" data-write-post onClick={onPost}>{k('write')}</button>
          )}
        </>
      ) : (
        <>
          {(kind === 'best' || kind === 'outsized') && <Tiles engagement={engagement} followers={followers} k={k} />}
          <div className="ins-plist">
            {shown.map((p, i) => <Row key={p.post_id} p={p} i={i} top={top} days={days} k={k} onOpen={onOpen} />)}
          </div>
          {hidden.length > 0 && (
            <div className="ins-morer" data-fold={open ? 'open' : fk} data-hidden={hidden.length} data-hidden-zero={z}>
              <span>{open ? '' : foldText}</span>
              <button type="button" data-fold-toggle onClick={() => setOpen(o => !o)}>{open ? k('showFewer') : k('show')}</button>
            </div>
          )}
          <p className="ins-fine" data-fine={kind === 'none' ? 'none' : 'reached'}>
            {kind === 'none' ? k('fineNone') : k('fineReached')}
          </p>
        </>
      )}
    </section>
  );
};

const settled = <T,>(q: { data?: T; isError: boolean }): Settled<T> => (q.isError ? null : q.data);

export function InsightsPostsSection({ businessId, days, canPost, onPost, onOpen }: {
  businessId: string; days: number;
  /** Brief 194 §8 — true only when Write a post is the page's one post button. */
  canPost: boolean; onPost: () => void; onOpen: (postId: string) => void;
}) {
  const { t } = useTranslation('common');
  const q = useBusinessPostReach(businessId, days);
  const engagement = useBusinessEngagement(businessId, days);
  const followers = useBusinessFollowers(businessId, days);
  if (q.isError || !q.data) return null;
  const k: K = (key, options = {}) => t(`business.insights.posts.${key}`, { ...options, defaultValue: '' });
  return <PostsCard d={q.data} days={days} k={k} canWrite={canPost} onPost={onPost} onOpen={onOpen} engagement={settled(engagement)} followers={settled(followers)} />;
}
