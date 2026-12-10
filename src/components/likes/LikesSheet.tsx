/**
 * LikesSheet — the full list of who liked something.
 *
 * TITLE IS "Likes", NOT "Liked this post": a round can be hearted from a
 * Discover tile when no post exists at all, and the same round in the feed
 * shares that ONE list. The title has to describe the likes, not the post.
 *
 * Every row is the ACTOR: a business like shows the business's name and logo
 * (resolved in usePostLikes from business_accounts), never the human behind it.
 * Businesses have no handicap, so their row shows the business type instead. No empty handicap line.
 *
 * Read and presentation only. No like write path here.
 *
 * PAGINATION: renders 30 rows, pages on scroll.
 */
import { useClaimedLayer } from '@/lib/overlayLayers';
import { useTranslation } from 'react-i18next';
import { SECTION_TITLE } from '@/lib/tokens/type';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import type { ReactionKind } from '@/lib/reactionKind';
import { useEffect, useMemo, useRef, useState } from 'react';
import { navigateOverViewer } from '@/lib/fullscreen/navigateOverViewer';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { LIKES_SHEET_Z } from '@/lib/zLayers';
import { usePostLikers } from '@/hooks/usePostLikers';
import type { LikeSource } from '@/hooks/usePostLikes';
import { SubjectContextLine, type SubjectContext } from '@/components/sheets/SubjectContextLine';
import { useLikerStandings } from '@/features/comments-v2/hooks/useCommentsContext';
import type { LikerStanding } from '@/features/comments-v2/lib/standing';
import { PersonLine, businessCategoryLabel } from '@/components/sheets/PersonLine';

const PAGE = 30;

export interface LikesSheetProps {
  /** Group ink is origin-owned; counts, HCP and business metadata never opt in. */
  open: boolean;
  onClose: () => void;
  postId: string | null;
  /** The surface's own like count — never the list length. */
  count: number;
  source?: LikeSource;
  kind?: ReactionKind;
  /**
   * H.5 — OPTIONAL course context: what the sheet is about. Absent -> no
   * context line and no course segment; the sheet behaves exactly as before.
   */
  subject?: SubjectContext | null;
}

/** H.4 — one segment after the handicap; null renders nothing at all. */
function standingSegment(s: LikerStanding | undefined): { text: string; record: boolean; tier: string } | null {
  if (!s) return null;
  if (s.kind === 'record') return { text: `Lowest gross \u00B7 ${s.value}`, record: true, tier: 'record' };
  if (s.kind === 'best') return { text: `Best here ${s.value}`, record: false, tier: 'best' };
  return { text: s.n === 1 ? 'Played here once' : `Played here ${s.n} times`, record: false, tier: 'played' };
}

export function LikesSheet({ open, onClose, postId, count, source = 'post', kind = 'like', subject = null }: LikesSheetProps) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { likers, isLoading } = usePostLikers(postId, open, source);
  // BRIEF 20 D1 — claim-on-open layer (floor LIKES_SHEET_Z).
  const likesZ = useClaimedLayer(open, LIKES_SHEET_Z);
  const [visible, setVisible] = useState(PAGE);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) setVisible(PAGE);
  }, [open, postId]);

  const rows = useMemo(() => likers.slice(0, visible), [likers, visible]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 120) {
      setVisible((v) => (v < likers.length ? v + PAGE : v));
    }
  };

  const { user } = useSupabaseSession();

  /* THREE TIERS, in usePostLikers' own order: the hook returns the viewer
     first (isViewer), then people the viewer follows (!isViewer &&
     isFollowing), then everyone else. The sheet renders all three: the
     viewer's row with NO eyebrow (the amber "· You" names it), then
     "People you follow", then "Everyone else". Nothing is re-sorted within a
     group, and an empty group renders nothing, eyebrow included. */
  const viewerRows = rows.filter((l) => l.isViewer);
  const followed = rows.filter((l) => !l.isViewer && l.isFollowing);
  const others = rows.filter((l) => !l.isViewer && !l.isFollowing);

  /* H.4 — ONE batched pair of reads for the whole sheet, personal likers only. */
  const standingIds = useMemo(
    () => likers.filter((l) => l.actorType !== 'business').map((l) => l.actorId ?? l.userId).filter(Boolean) as string[],
    [likers],
  );
  const { data: standingByUser } = useLikerStandings(subject?.courseId ?? null, standingIds, open);

  const renderRow = (l: (typeof rows)[number], i: number, firstPad = false) => {
    const isBusiness = l.actorType === 'business';
    const actorId = l.actorId ?? l.userId;
    // Actor-matched in usePostLikers — a member acting as a business is not
    // "you" on their personal row, and is "you" on the business's.
    const isViewer = l.isViewer;
    return (
      <button
        key={`${l.actorType ?? 'personal'}:${actorId}`}
        type="button"
        onClick={() => {
          onClose();
          if (isBusiness) {
            if (l.username) navigateOverViewer(navigate, `/business/${l.actorId ?? l.userId}`);
          } else if (l.username) {
            navigateOverViewer(navigate, `/profile/${l.username}`);
          }
        }}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          width: '100%',
          padding: firstPad ? '12px 16px 10px' : '10px 16px',
          background: 'transparent',
          border: 'none',
          textAlign: 'left',
        }}
      >
        {/* Inset rule from 68px so the avatar column is unbroken; none above a group's first row. */}
        {i > 0 && (
          <span aria-hidden style={{ position: 'absolute', top: 0, left: 68, right: 0, height: 1, background: A.SOFT }} />
        )}
        <SquircleAvatar
          size={40}
          src={l.avatarUrl}
          alt={l.displayName}
          userId={isBusiness ? null : actorId}
          hairlineRing
        />
        <div style={{ minWidth: 0, flex: 1 }}>
          <ProMemberName businessId={isBusiness ? actorId : null} userId={isBusiness ? null : actorId}><div
            style={{
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: '-0.01em',
              /* Amber = the viewer, and nothing else on this surface. */
              color: isViewer ? A.AMBER : A.INK,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {l.displayName || l.username}
            {isViewer ? ' · You' : null}
          </div></ProMemberName>
          {/* Brief 150 — the one identity line shared with Comments. Ruling 4: a
              personal liker with no handicap (withheld or absent) gets no line at
              all — a standing is a score and must not stand in for the handicap. */}
          {(isBusiness || l.handicapIndex != null) && <PersonLine
            hcp={isBusiness ? null : l.handicapIndex}
            businessLabel={isBusiness ? businessCategoryLabel(l.businessType) : null}
            standing={isBusiness ? null : standingSegment(standingByUser?.get(actorId))}
            dataAttr="liker-standing"
          />}
        </div>
        <ChevronRight size={16} color={A.DIM} aria-hidden style={{ flexShrink: 0 }} />
      </button>
    );
  };

  const eyebrow = (label: string) => (
    <div data-eyebrow="likes-sheet-1" style={{ padding: '16px 16px 6px', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: A.INK }}>
      {label}
    </div>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      zIndexBase={likesZ}
      maxHeight="85dvh"
    >
      <div style={{ padding: '4px 16px 13px', borderBottom: `1px solid ${A.BORDER}` }}>
        <div style={{ ...SECTION_TITLE, color: A.INK }}>
          {kind === 'celebrate' ? t('reactions.sheetTitleCelebrated') : 'Likes'}
        </div>
        <SubjectContextLine subject={subject} dataAttr="likes-context" />
        {/* The surface's own count — never likers.length. */}
        <div data-likes-count="true" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: A.DIM, marginTop: 8 }}>
          {count === 1 ? '1 person' : `${count.toLocaleString()} people`}
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        style={{ overflowY: 'auto', maxHeight: '68dvh', overscrollBehavior: 'contain' }}
      >
        {isLoading && rows.length === 0 ? (
          <LikesSkeleton />
        ) : (
          <>
            {viewerRows.length > 0 && (
              <div data-likes-group="viewer">
                {viewerRows.map((l, i) => renderRow(l, i, i === 0))}
              </div>
            )}
            {followed.length > 0 && (
              <div data-likes-group="following">
                {eyebrow('People you follow')}
                {followed.map((l, i) => renderRow(l, i))}
              </div>
            )}
            {others.length > 0 && (
              <div data-likes-group="others">
                {eyebrow('Everyone else')}
                {others.map((l, i) => renderRow(l, i))}
              </div>
            )}
          </>
        )}
      </div>
    </BottomSheet>
  );
}

/** Brief 150 §8 — four rows in the row geometry while likers load. */
const LIKES_SKELETON_NAMES = [120, 96, 138, 110];
function LikesSkeleton() {
  const SH = 'rgba(255,255,255,0.08)';
  return (
    <div data-likes-skeleton="true">
      {LIKES_SKELETON_NAMES.map((w, i) => (
        <div key={i} data-likes-skeleton-row="true" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, padding: i === 0 ? '12px 16px 10px' : '10px 16px' }}>
          {i > 0 && <span aria-hidden style={{ position: 'absolute', top: 0, left: 68, right: 0, height: 1, background: A.SOFT }} />}
          <div className="rounded-[34%]" style={{ width: 40, height: 40, flexShrink: 0, background: SH }} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="rounded" style={{ width: w, height: 12, background: SH }} />
            <div className="rounded" style={{ width: w - 34, height: 9, marginTop: 8, background: SH }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default LikesSheet;
