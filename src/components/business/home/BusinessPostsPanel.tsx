/**
 * Brief 184 §4 — Business home: Your posts (last 30 days). Exact match of the
 * signed-off your_businesses_mock (states 1, 2, 4, 5, 10).
 *
 * Owner, admin and editor only. Figures come from the Insights hooks at 30
 * days (shared cache): posts = the read's posts_in_period (Brief 185; the list
 * also holds older posts seen in the period and is capped, so its length is
 * not a count), falling back to the list's rows created within period_days
 * when an older function omits it; reached and engagements from the
 * engagement read; useBusinessWeek supplies last_post_at
 * and followers_total for the empty copy. Loading until all three settle; any
 * one failing is the panel's error, never zeros. The best post is posts[0]
 * (server order) and only shows once it reached someone; its thumbnail is one
 * read of the post's first media and is simply absent when there is none.
 * Copy: common:business.home.posts.*.
 */
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { BusinessMembership } from '@/hooks/useMyBusinesses';
import { useBusinessPostReach } from '@/hooks/useBusinessPostReach';
import { useBusinessEngagement } from '@/hooks/useBusinessEngagement';
import { useBusinessWeek } from '@/hooks/useBusinessWeek';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { stripMentionMarkup } from '@/lib/mentions/format';
import { formatNumber } from '@/i18n/format';
import {
  W, cardStyle, kickerStyle, paraStyle, figsStyle, labelStyle, figStyle, skStyle, pillStyle, panelHeadStyle,
} from './BusinessWeekCard';

export const POSTS_PANEL_DAYS = 30;
const SOFT = 'rgba(248,250,252,0.5)';

function useBestPostThumb(postId: string | undefined) {
  return useQuery({
    queryKey: ['business-best-post-thumb', postId],
    enabled: !!postId,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<string | null> => {
      const { data, error } = await supabase
        .from('post_media')
        .select('media_type, media_url, poster_url')
        .eq('post_id', postId as string)
        .order('display_order')
        .limit(1)
        .maybeSingle();
      if (error || !data) return null;
      return (data.media_type === 'video' ? data.poster_url : data.media_url) || null;
    },
  });
}

export function BusinessPostsPanel({ membership }: { membership: BusinessMembership }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { business, role } = membership;
  const allowed = role !== 'analyst';
  const id = allowed ? business.id : undefined;
  const reachQ = useBusinessPostReach(id, POSTS_PANEL_DAYS);
  const engagementQ = useBusinessEngagement(id, POSTS_PANEL_DAYS);
  const weekQ = useBusinessWeek(id);

  const ready = !reachQ.isPending && !engagementQ.isPending && !weekQ.isPending;
  const failed = reachQ.isError || engagementQ.isError || weekQ.isError;
  const best = ready && !failed && reachQ.data?.posts[0]?.reached > 0 ? reachQ.data.posts[0] : undefined;
  const { data: thumb } = useBestPostThumb(best?.post_id);

  if (!allowed) return null;

  const labels = [
    t('business.home.posts.labels.posts', { defaultValue: 'Posts' }),
    t('business.home.posts.labels.reached', { defaultValue: 'Reached' }),
    t('business.home.posts.labels.engagements', { defaultValue: 'Engagements' }),
  ];
  const kicker = (
    <div data-posts-kicker="" style={kickerStyle}>
      <span>{t('business.home.posts.kicker', { defaultValue: 'Your posts' })}</span>
      <span style={{ color: W.dim, letterSpacing: '0.12em' }}>{t('business.home.posts.window', { defaultValue: 'Last 30 days' })}</span>
    </div>
  );

  if (failed) {
    return (
      <section data-business-posts="error" style={cardStyle}>
        {kicker}
        <div style={panelHeadStyle}>{t('business.home.posts.error.title', { defaultValue: "Your posts didn't load." })}</div>
        <div style={{ marginTop: 12 }}>
          <button
            type="button"
            data-posts-retry=""
            onClick={() => { void reachQ.refetch(); void engagementQ.refetch(); void weekQ.refetch(); }}
            style={pillStyle}
          >
            {t('business.home.posts.error.retry', { defaultValue: 'Try again' })}
          </button>
        </div>
      </section>
    );
  }

  if (!ready || !reachQ.data || !engagementQ.data || !weekQ.data) {
    return (
      <section data-business-posts="loading" aria-busy="true" style={cardStyle}>
        {kicker}
        <div style={figsStyle}>
          {labels.map((l) => (
            <div key={l} data-posts-fig="">
              <div style={labelStyle}>{l}</div>
              <div data-sk="figure" style={{ ...skStyle, marginTop: 4, height: 26, width: '60%' }} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  const posts = reachQ.data.posts;
  const engagement = engagementQ.data;
  const week = weekQ.data;

  if (posts.length === 0) {
    const never = week.last_post_at == null;
    const f = week.followers_total;
    const value = formatNumber(f);
    const para = f > 0
      ? never
        ? t('business.home.posts.empty.followersFirst', { defaultValue: f === 1 ? 'Your {{value}} follower is the golfer most likely to see your first post.' : 'Your {{value}} followers are the golfers most likely to see your first post.', count: f, value })
        : t('business.home.posts.empty.followersNext', { defaultValue: f === 1 ? 'Your {{value}} follower is the golfer most likely to see your next post.' : 'Your {{value}} followers are the golfers most likely to see your next post.', count: f, value })
      : never
        ? t('business.home.posts.empty.quickestFirst', { defaultValue: 'Your first post is the quickest way to be seen.' })
        : t('business.home.posts.empty.quickestNew', { defaultValue: 'A new post is the quickest way to be seen.' });
    return (
      <section data-business-posts="empty" data-posts-empty={never ? 'never' : 'quiet'} data-followers={f} style={cardStyle}>
        {kicker}
        <div style={panelHeadStyle}>
          {never
            ? t('business.home.posts.empty.never', { defaultValue: 'Nothing posted yet.' })
            : t('business.home.posts.empty.quiet', { defaultValue: 'Nothing posted in the last 30 days.' })}
        </div>
        <div style={paraStyle}>{para}</div>
        <button
          type="button"
          data-posts-post=""
          onClick={() => usePostStudioStore.getState().openPostStudio({ actorType: 'business', actorId: business.id })}
          style={{ ...pillStyle, marginTop: 12, gap: 6 }}
        >
          <Plus style={{ width: 16, height: 16 }} strokeWidth={1.9} />
          {t('business.home.posts.post', { defaultValue: 'Post as business' })}
        </button>
      </section>
    );
  }

  const since = Date.now() - reachQ.data.period_days * 86_400_000;
  const postCount = reachQ.data.posts_in_period
    ?? posts.filter((p) => new Date(p.created_at).getTime() >= since).length;
  const figures = [postCount, engagement.reached, engagement.likes + engagement.comments];
  const preview = best ? stripMentionMarkup(best.preview).trim() : '';
  const bestEngagements = best ? best.likes + best.comments : 0;

  return (
    <section data-business-posts="ready" style={cardStyle}>
      {kicker}
      <div style={figsStyle}>
        {labels.map((l, i) => (
          <div key={l} data-posts-fig={['posts', 'reached', 'engagements'][i]}>
            <div style={labelStyle}>{l}</div>
            <div style={figStyle}>{formatNumber(figures[i])}</div>
          </div>
        ))}
      </div>
      {best && (
        <button
          type="button"
          data-posts-best={best.post_id}
          onClick={() => navigate(`/post/${best.post_id}`)}
          style={{
            display: 'flex', gap: 12, alignItems: 'center', width: '100%', marginTop: 14, padding: '12px 0 0',
            borderTop: `1px solid ${W.hair}`, borderRight: 0, borderBottom: 0, borderLeft: 0,
            background: 'none', color: W.ink, textAlign: 'left',
          }}
        >
          {thumb && (
            <img
              data-posts-thumb=""
              src={thumb}
              alt=""
              style={{ width: 54, height: 54, borderRadius: 12, flex: 'none', objectFit: 'cover' }}
            />
          )}
          <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span style={labelStyle}>{t('business.home.posts.best', { defaultValue: 'Best post' })}</span>
            <b data-posts-best-preview="" style={{ fontSize: 13.5, fontWeight: 600, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: W.ink }}>
              {preview
                ? `“${preview}”`
                : t('business.home.posts.noCaption', { defaultValue: 'Post without a caption' })}
            </b>
            <span data-posts-best-meta="" data-reached={best.reached} data-engagements={bestEngagements} style={{ fontSize: 12, fontWeight: 500, color: SOFT, marginTop: 2 }}>
              {t('business.home.posts.reached', { defaultValue: '{{value}} reached', value: formatNumber(best.reached) })}
              {' · '}
              {t('business.home.posts.engagements', { defaultValue: bestEngagements === 1 ? '{{value}} engagement' : '{{value}} engagements', count: bestEngagements, value: formatNumber(bestEngagements) })}
            </span>
          </span>
        </button>
      )}
    </section>
  );
}
