/**
 * RoundPage — /round/:whsScoreId
 *
 * BRIEF_ROUND_PAGE. A round finally has its own address. Until now the
 * scorecard was only ever a sheet opened inside whatever page you were on, so
 * a round notification had to borrow /handicap/:userId?score= to host it.
 *
 * S1.2 / S1.3 — THIS PAGE IS A HOST, NOT A SECOND SCORECARD. It mounts the
 * canonical RoundDetailSheet (itself a thin wrapper over CardScorecardSheet),
 * so the summary header, chart, hole grid and stat rail are literally the same
 * component the rest of the app renders. Nothing is forked. Any redesign of the
 * sheet lands here for free.
 *
 * S5.1 — THIS ROUTE IS THE INTENDED TARGET FOR OPEN GRAPH TAGS on a shared
 * round, and for a future share action on the sheet. Neither is built here: the
 * SPA serves static OG tags and fixing that is its own piece of work.
 *
 * SIGNED OUT (S2.3): the round page renders for a guest, but the CARD CANNOT.
 * whs_scores' only public-facing policy (whs_scores_select_public_visible) is
 * granted to the `authenticated` role alone, so an anonymous reader gets zero
 * rows from every round in the database. Rather than show a guest the generic
 * "scorecard unavailable" (which would be a lie about why), a signed-out
 * visitor gets an explicit sign-in state. No member data crosses RLS.
 */

import React, { useMemo } from 'react';
import { useParams, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Table } from 'lucide-react';

import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { RoundDetailSheet } from '@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet';
import { A, SANS, Panel } from '@/features/courses/components/holes/analytical/tokens';
import { RoundPageSkeleton } from '@/components/skeletons/RoundPageSkeleton';
import { usePageReady } from '@/perf/usePageReady';
import { INK_ON_LIGHT } from '@/lib/tokens/surfaces';


/**
 * Who played this round. The sheet needs the owner for the player identity
 * block (name, avatar, handicap) and for "view profile".
 *
 * The post is tried first: verified in the database, every round post carries a
 * distinct whs_score_id and an author, so it is a safe one-hop lookup and it is
 * readable without touching the handicap tables. If a round has no post (it was
 * never shared), fall back to the connection that owns the score — subject to
 * the same RLS as the card itself.
 */
function useRoundOwner(scoreId: string | undefined) {
  return useQuery({
    queryKey: ['round-page-owner', scoreId ?? ''],
    enabled: !!scoreId,
    staleTime: 300_000,
    queryFn: async (): Promise<string | null> => {
      const { data: post } = await supabase
        .from('posts')
        .select('user_id')
        .eq('whs_score_id', scoreId as string)
        .eq('status', 'published')
        .maybeSingle();
      if (post?.user_id) return post.user_id as string;

      const { data: score } = await supabase
        .from('whs_scores' as never)
        .select('connection_id')
        .eq('id', scoreId as string)
        .maybeSingle();
      const connectionId = (score as { connection_id?: string } | null)?.connection_id;
      if (!connectionId) return null;

      const { data: conn } = await supabase
        .from('whs_connections' as never)
        .select('user_id')
        .eq('id', connectionId)
        .maybeSingle();
      return (conn as { user_id?: string } | null)?.user_id ?? null;
    },
  });
}

const StateShell: React.FC<{
  title: string;
  body: string;
  cta?: { label: string; onClick: () => void };
}> = ({ title, body, cta }) => (
  <div
    style={{
      minHeight: '100dvh', background: A.CANVAS, display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
    }}
  >
    <Panel style={{ maxWidth: 320, width: '100%', textAlign: 'center' }}>
      <div
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          gap: 10, padding: '18px 0 6px', color: A.MUTE, fontFamily: SANS,
        }}
      >
        <Table size={22} strokeWidth={1.6} />
        <div style={{ fontSize: 17, fontWeight: 700, color: A.INK }}>{title}</div>
        <div style={{ fontSize: 12.5, lineHeight: 1.5, color: A.MUTE, maxWidth: 250 }}>{body}</div>
        {cta ? (
          <button
            type="button"
            onClick={cta.onClick}
            style={{
              marginTop: 8, padding: '10px 18px', borderRadius: 14,
              background: A.AMBER, color: INK_ON_LIGHT, fontSize: 13, fontWeight: 700,
            }}
          >
            {cta.label}
          </button>
        ) : null}
      </div>
    </Panel>
  </div>
);

const RoundPage: React.FC = () => {
  const { whsScoreId } = useParams<{ whsScoreId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation(['courses']);
  const { user, loading: authLoading } = useSupabaseSession();

  /**
   * S2.4 — A DESTINATION, NOT AN OVERLAY. React Router marks the first entry of
   * a session with key 'default', so a cold launch straight to this URL has no
   * history to pop: closing goes to Activity (/notificationmessages) with a
   * replace. A synthesised background (cold push / shared link, see below)
   * also closes to Activity with a replace — never -1, since the replaced
   * entry has a real key but nothing behind it. Any other in-app arrival goes
   * back where it came from.
   */
  const hasHistory = location.key !== 'default';
  /**
   * OVERLAY OR PAGE, DECIDED BY HOW IT WAS ENTERED. App.tsx mounts this
   * same component in its backgroundLocation block, where the origin
   * page is still rendered beneath us — so the sheet takes its normal
   * overlay presentation and rises over it, exactly as a score tile
   * does on Explore. A cold arrival has no backgroundLocation and keeps
   * the full-page presentation this route was built for.
   */
  const asOverlay = Boolean(
    (location.state as { backgroundLocation?: unknown } | null)?.backgroundLocation,
  );
  const navState = location.state as
    | { backgroundLocation?: unknown; synthesisedBackground?: boolean }
    | null;
  const synthesised = navState?.synthesisedBackground === true;
  // A history pop (navigate(-1)) is async and cannot be followed by a push in
  // the same tick — the queued back() would pop the pushed page. Any
  // route-mounted host offering "leave to another page" actions must replace,
  // never pop-then-push (see onLeave below).
  const goBack = () => {
    if (hasHistory && !synthesised) navigate(-1);
    else navigate('/notificationmessages', { replace: true, state: { exitFromPushRound: true } });
  };

  /**
   * ?openComments=1 — a comment notification on a round lands with the comments
   * already up, the same marker PostDeepLinkPage reads for a normal post.
   */
  const openCommentsRequested =
    new URLSearchParams(location.search).get('openComments') === '1';
  /** Brief 180 — ?comment= names the comment the sheet scrolls to. */
  const initialCommentId = new URLSearchParams(location.search).get('comment');

  const ownerQuery = useRoundOwner(whsScoreId);
  const ownerId = ownerQuery.data ?? null;

  const missingId = !whsScoreId;
  const signedOut = !authLoading && !user;
  /**
   * MICRO_BRIEF_ROUND_LINK_FLASH S3.2 — the page's OWN pending state, not just
   * the lazy-chunk one. Until the session has settled and the round's owner has
   * resolved, the sheet would mount with a null player identity and reflow when
   * it arrived, so hold the content-shaped skeleton instead.
   */
  const pending = !missingId && (authLoading || ownerQuery.isLoading);
  usePageReady(!pending);

  const content = useMemo(() => {
    /* COLD AND UNDECIDED: the session has not settled, so we do not yet know
       whether this becomes a sheet over Activity or a sign-in shell. Painting
       the PAGE skeleton here would commit to a presentation we are about to
       replace — the flash BRIEF_ROUND_PUSH_OPENS_AS_SHEET §1 exists to
       prevent. Render nothing and let the boot shield hold. */
    const undecided = !asOverlay && !synthesised && !missingId;
    if (pending) return (asOverlay || undecided) ? null : <RoundPageSkeleton />;

    if (missingId) {

      return (
        <StateShell
          title={t('courses:scorecard.unavailableTitle')}
          body={t('courses:scorecard.unavailableBody')}
          cta={{ label: t('courses:scorecard.roundBack'), onClick: goBack }}
        />
      );
    }
    if (signedOut) {
      return (
        <StateShell
          title={t('courses:scorecard.roundSignInTitle')}
          body={t('courses:scorecard.roundSignInBody')}
          cta={{
            label: t('courses:scorecard.roundSignInCta'),
            onClick: () => navigate(`/auth?redirect=${encodeURIComponent(location.pathname)}`),
          }}
        />
      );
    }
    // The sheet owns every remaining outcome: it shows a syncing state while the
    // score resolves, and its 'unavailable' state for a deleted score or one
    // this viewer cannot see under RLS. Nothing here can end in a blank screen.
    const sheet = (
      <RoundDetailSheet
        open
        presentation={asOverlay ? 'overlay' : 'page'}
        onClose={goBack}
        onLeave={(to) => navigate(to, { replace: true })}
        scoreId={whsScoreId}
        profileUserId={ownerId}
        initialCommentsOpen={openCommentsRequested}
        initialCommentId={initialCommentId}
      />
    );
    /* The canvas is the PAGE's, not the overlay's: an opaque 100dvh
       backdrop over Activity would defeat the point. */
    /* UNREACHABLE VIA ROUTING (BRIEF_ROUND_PUSH_OPENS_AS_SHEET): every cold
       arrival is redirected below with a synthesised backgroundLocation, so
       asOverlay is always true. Kept deliberately. KNOWN FAULT if revived: this
       page branch applies no bottom clearance, while the floating nav publishes
       its height as --bottom-nav-height — anything restoring it must pad to it. */
    return asOverlay ? sheet : (
      <div style={{ minHeight: '100dvh', background: A.CANVAS }}>
        {sheet}
      </div>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, missingId, signedOut, whsScoreId, ownerId, t, hasHistory, authLoading, asOverlay, synthesised, openCommentsRequested, initialCommentId]);

  /**
   * BRIEF_ROUND_PUSH_OPENS_AS_SHEET — a cold arrival (push into a cold app,
   * shared link) has no backgroundLocation. Redirect BEFORE anything paints —
   * a render-time <Navigate>, not an effect — to the same URL (search kept, so
   * ?openComments=1 survives) with Activity synthesised beneath. LOOP GUARD:
   * the replaced entry carries backgroundLocation, so the second pass takes
   * the overlay path; if router state was ever stripped and we arrive with the
   * synthesised marker but no background, we do NOT redirect again.
   * Settled signed-out visitors are not redirected (they keep the sign-in
   * shell); on the web the AppDownloadGate in App.tsx runs before this.
   */
  if (!asOverlay && !synthesised && !missingId && !authLoading && !signedOut) {
    return (
      <Navigate
        replace
        to={location.pathname + location.search}
        state={{
          backgroundLocation: {
            pathname: '/notificationmessages',
            search: '', hash: '', state: null, key: 'default',
          },
          synthesisedBackground: true,
        }}
      />
    );
  }

  return content;
};

export default RoundPage;
