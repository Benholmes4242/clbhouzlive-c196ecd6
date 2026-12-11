/**
 * BRIEF_MESSAGES_DARK §2 / §4 — the inbox on the Clubhouse canvas (#05070A).
 *
 * THE LIST CARRIES NO PHOTOGRAPH (§2.1, withdrawn from the previous brief). On
 * Echo a photograph had a referent — the course being asked about. Here it had
 * none: not the member's course, not the thread's course, just a picture behind
 * a utility list. THE IMAGE IS INFORMATION OR IT IS ABSENT, NEVER ATMOSPHERE.
 *
 * BRIEF_MESSAGES_INBOX_LANDING: search, the played-with rail and the filter
 * chips render whenever there is at least one thread — a binary, not a
 * threshold. The empty inbox is unchanged. Threads with nothing said in them
 * are not rendered at all (§4.1).
 */


import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Archive, ChevronLeft, PencilLine, Plus, Search, X } from 'lucide-react';
import { useConversations } from '@/hooks/messaging/useConversations';
import { ConversationRow } from './ConversationRow';
import NewConversationSheet from './NewConversationSheet';
import InboxEmptyState from './InboxEmptyState';
import { useMessagingActor } from '@/hooks/messaging/useMessagingActor';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useSharedGroundBatch } from '@/hooks/messaging/useSharedGround';
import { useInboxStarters } from '@/hooks/messaging/useInboxStarters';
import { useStartConversation } from '@/hooks/messaging/useStartConversation';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { RailChips } from '@/components/ui/RailChips';
import { MemberRailTile } from './MemberRailTile';
import { formatDayMonthShortGB } from '@/i18n/format';
import { safeLocalStorage } from '@/utils/safeLocalStorage';
import { isSpeakableThread } from './messagePreview';
import { unreadChipValue } from './threadRules';
import { useInboxLastSenders } from '@/hooks/messaging/useInboxLastSenders';
import { MSG, MT } from '@/features/messaging-dark/tokens';
import '@/features/messaging-dark/messages-dark.css';

type InboxFilter = 'all' | 'unread' | 'played';
const RAIL_CAP = 8;

const SkeletonRow: React.FC = () => (
  <div className="msg-row msg-inbox-row" data-testid="inbox-skeleton-row" style={{ pointerEvents: 'none', position: 'relative', height: 'auto', padding: '11px 16px', gap: 13 }}>
    <div style={{ width: 52, height: 52, borderRadius: '34%', background: '#1C1C21', flex: 'none' }} />
    <div className="flex-1 flex flex-col" style={{ gap: 8 }}>
      <div style={{ height: 13, width: '38%', borderRadius: 6, background: '#1C1C21' }} />
      <div style={{ height: 11, width: '66%', borderRadius: 5, background: '#1C1C21' }} />
    </div>
  </div>
);

const OUTLINE_BTN: React.CSSProperties = {
  marginTop: 18, color: MSG.INK, fontSize: 14, fontWeight: 700, padding: '10px 18px',
  borderRadius: 12, border: '1px solid rgba(255,255,255,0.25)', background: 'transparent',
};

const StateBlock: React.FC<{ title: string; body: string; children?: React.ReactNode; testId?: string }> = ({ title, body, children, testId }) => (
  <div data-testid={testId} className="flex flex-col items-center justify-center text-center" style={{ padding: '72px 32px' }}>
    <p style={{ color: MSG.INK, fontSize: 17, fontWeight: 700, margin: 0 }}>{title}</p>
    <p style={{ color: MSG.INK_2, fontSize: 14, margin: '6px 0 0', lineHeight: 1.45 }}>{body}</p>
    {children}
  </div>
);

/** Brief 159 §3b — the row that ends the list when any thread is archived. */
export const ArchivedRow: React.FC<{ count: number; unread: boolean; onOpen: () => void; label: string }> = ({ count, unread, onOpen, label }) => (
  <button
    type="button"
    data-testid="inbox-archived-row"
    onClick={onOpen}
    className="active:opacity-60"
    style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 13, width: '100%', padding: '11px 16px', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer' }}
  >
    <span aria-hidden style={{ position: 'absolute', top: 0, left: 81, right: 0, borderTop: `0.5px solid ${MSG.RULE}` }} />
    <span style={{ width: 52, height: 52, borderRadius: '34%', background: MSG.RAISED, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      <Archive size={22} color={MSG.INK_2} />
    </span>
    <span style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: 600, color: MSG.INK }}>{label}</span>
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flex: 'none' }}>
      {unread ? <span data-testid="inbox-archived-dot" style={{ width: 8, height: 8, borderRadius: 4, background: MSG.INK }} /> : null}
      <span data-testid="inbox-archived-count" style={{ fontSize: 12.5, color: MSG.INK_3, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
    </span>
  </button>
);

const InboxV2Page: React.FC = () => {
  const { t } = useTranslation(['messaging', 'common']);
  const navigate = useNavigate();
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeQuery, setComposeQuery] = useState<string | undefined>(undefined);
  const [query, setQuery] = useState('');
  /* The type chip lives in ?type= so page_view paths tell chips apart
     (usePageTracking treats a change in `type` as a screen change). */
  const [searchParams, setSearchParams] = useSearchParams();
  const rawType = searchParams.get('type');
  const filter: InboxFilter = rawType === 'unread' || rawType === 'played' ? rawType : 'all';
  const setFilter = useCallback((v: InboxFilter) => {
    setSearchParams((prev) => { const n = new URLSearchParams(prev); n.set('type', v); return n; }, { replace: true });
  }, [setSearchParams]);
  const { conversations, isLoading, error, refetch, hasActor } = useConversations();
  const actor = useMessagingActor();
  const { byConversation: senders, isLoading: sendersLoading } = useInboxLastSenders(actor);
  const { user } = useSupabaseSession();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const { start } = useStartConversation();
  const { kind: starterKind, members: starters } = useInboxStarters(user?.id, !!user?.id, RAIL_CAP);
  const railIds = useMemo(
    () => (starterKind === 'played' ? starters.map((m) => m.userId) : []),
    [starterKind, starters],
  );
  const { byUserId: railGround } = useSharedGroundBatch(user?.id, railIds, RAIL_CAP);

  useEffect(() => {
    if (!actor) return;
    const key = `clbhouz_bizmsg_earlyaccess_dismissed_${actor.actorId}`;
    if (safeLocalStorage.get(key) === 'true') setBannerDismissed(true);
  }, [actor]);

  // §2.1 A thread with no messages has no preview because nothing was ever
  // said in it. It is not a blank row to fill — it is a row to leave out.
  // Brief 159 §3 — archived threads leave All / Unread / Played with, the
  // Unread value and search; ?view=archived lists only them.
  const archivedView = searchParams.get('view') === 'archived';
  const speakableAll = useMemo(
    () => conversations.filter(isSpeakableThread),
    [conversations],
  );
  const archivedList = useMemo(() => speakableAll.filter((c) => !!c.is_archived), [speakableAll]);
  const speakable = useMemo(
    () => (archivedView ? archivedList : speakableAll.filter((c) => !c.is_archived)),
    [archivedView, archivedList, speakableAll],
  );
  const archivedUnread = archivedList.some((c) => (c.unread_count ?? 0) > 0);

  const hasList = hasActor && !isLoading && !error && speakable.length > 0 && !archivedView;
  const isEmptyInbox = hasActor && !isLoading && !error && speakable.length === 0 && archivedList.length === 0 && !query.trim() && !archivedView;

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return speakable;
    return speakable.filter((c) => {
      const names = c.participants.map((p) => (p.name ?? p.username ?? '').toLowerCase());
      return (
        (c.title ?? '').toLowerCase().includes(q) ||
        names.some((n) => n.includes(q)) ||
        (c.last_message_preview ?? '').toLowerCase().includes(q)
      );
    });
  }, [speakable, query]);

  const otherPersonalId = (c: (typeof speakable)[number]) => {
    if (c.type !== 'direct') return null;
    const other = c.participants.find(
      (p) => !(p.actor_type === actor?.actorType && p.actor_id === actor?.actorId),
    );
    return other?.actor_type === 'personal' ? other.actor_id : null;
  };

  // §2.3 the context line. ONE batched count query for the whole list; round
  // detail only for direct threads that actually have shared golf.
  const directUserIds = useMemo(
    () =>
      searched
        .map(otherPersonalId)
        .filter((id): id is string => !!id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searched, actor],
  );
  const { byUserId } = useSharedGroundBatch(user?.id, directUserIds);

  const groundOf = (c: (typeof speakable)[number]) => {
    const id = otherPersonalId(c);
    return id ? byUserId[id] : undefined;
  };

  // Chips filter the in-memory list only; they compose with the search query.
  const visible = searched.filter((c) => {
    if (filter === 'unread') return c.unread_count > 0;
    if (filter === 'played') {
      const g = groundOf(c);
      return !!g && g.count > 0;
    }
    return true;
  });
  const searching = !!query.trim();
  const isFiltering = searching || filter !== 'all';
  const unreadValue = unreadChipValue(speakable);

  return (
    <div className="messages-root" style={{ background: MSG.BLACK, color: MSG.INK }}>
      <div className="flex h-full w-full flex-col" style={{ background: MSG.BLACK }}>
        {/* ── Header: no photograph, no scrim (§2.1). Flat canvas. ──────── */}
        <header
          className="z-30 flex-shrink-0"
          style={{ position: 'relative', background: MSG.BLACK }}
        >

          <div style={{ position: 'relative', paddingTop: 'max(env(safe-area-inset-top, 0px), 47px)' }}>
            <div className="flex items-center justify-between" style={{ height: 44, padding: '0 6px' }}>
              <button
                type="button"
                onClick={() => {
                  if (archivedView) { navigate('/messages'); return; }
                  // Brief 159 §7a — opened from a push: no history to go back to.
                  const idx = (window.history.state as { idx?: number } | null)?.idx;
                  if (typeof idx === 'number' ? idx > 0 : window.history.length > 1) navigate(-1);
                  else navigate('/');
                }}
                aria-label={t('messaging:a11y.back')}
                className="active:opacity-60"
                style={{ width: 40, height: 40, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: MSG.INK }}
              >
                <ChevronLeft size={24} strokeWidth={2.3} />
              </button>
              <button
                type="button"
                aria-label={t('messaging:a11y.newMessage')}
                onClick={() => { setComposeQuery(undefined); setComposeOpen(true); }}
                className="active:opacity-60"
                style={{ width: 40, height: 40, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: MSG.INK }}
              >
                <PencilLine size={20} />
              </button>
            </div>
            <h1 style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.1, color: MSG.INK, margin: 0, padding: '2px 16px 0' }}>
              {archivedView ? t('messaging:archived.title', { defaultValue: 'Archived' }) : t('messaging:title.inbox')}
            </h1>
          </div>

          {hasList ? (
            <>
              <div
                style={{
                  margin: '12px 16px 0',
                  height: 40,
                  borderRadius: 13,
                  background: MSG.RAISED,
                  border: 'none',
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Search size={17} color={MSG.INK_3} />
                <input
                  className="msg-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('messaging:search.threads', {
                    defaultValue: 'Search conversations',
                  })}
                  aria-label={t('messaging:search.threads', {
                    defaultValue: 'Search conversations',
                  })}
                  style={{ fontSize: 15.5, fontWeight: 400, color: MSG.INK }}
                />
                {query ? (
                  <button
                    type="button"
                    aria-label={t('messaging:search.clear', { defaultValue: 'Clear search' })}
                    onClick={() => setQuery('')}
                    className="active:opacity-60"
                    style={{ width: 20, height: 20, borderRadius: 10, background: '#3A3A42', border: 'none', padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: MSG.RAISED }}
                  >
                    <X size={12} strokeWidth={3} />
                  </button>
                ) : null}
              </div>

              {starterKind === 'played' && !searching ? (
                <div
                  className="no-scrollbar"
                  style={{
                    display: 'flex',
                    overflowX: 'auto',
                    WebkitOverflowScrolling: 'touch',
                    padding: '16px 16px 2px',
                    gap: 12,
                    alignItems: 'flex-start',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => { setComposeQuery(undefined); setComposeOpen(true); }}
                    aria-label={t('messaging:a11y.newMessage')}
                    className="active:opacity-60"
                    style={{ width: 64, flex: 'none', background: 'transparent', border: 'none', padding: 0, textAlign: 'center' }}
                  >
                    <div
                      style={{
                        width: 58,
                        height: 58,
                        margin: '0 auto',
                        borderRadius: '34%',
                        border: '1.5px dashed #3A3A42',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: MSG.INK_2,
                      }}
                    >
                      <Plus size={20} />
                    </div>
                    <div style={{ marginTop: 6, fontSize: 12, fontWeight: 600, color: MSG.INK_2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t('messaging:rail.start', { defaultValue: 'Start' })}
                    </div>
                  </button>
                  {starters.map((m) => {
                    const date = railGround[m.userId]?.lastPlayDate ?? m.lastPlayDate;
                    /* MS1 §6 — the time-since-played moves from the pill above
                       the avatar to a dim "{d MMM}" line under the first name. */
                    return (
                      <MemberRailTile
                        key={m.userId}
                        onClick={() => start({ actorType: 'personal', actorId: m.userId })}
                        avatarUrl={m.avatarUrl}
                        userId={m.userId}
                        name={m.name}
                        label={m.name.split(' ')[0]}
                        subLabel={date ? formatDayMonthShortGB(date) : null}
                        hairlineRing
                        width={64}
                        avatarSize={58}
                        nameGap={6}
                        labelStyle={{ fontSize: 12, fontWeight: 600, color: MSG.INK }}
                      />
                    );
                  })}
                </div>
              ) : null}

              {!searching ? <div style={{ padding: '16px 16px 6px' }}>
                <RailChips
                  ariaLabel={t('messaging:title.inbox')}
                  value={filter}
                  onChange={(v) => setFilter(v as InboxFilter)}
                  options={[
                    { id: 'all', label: t('messaging:filter.all', { defaultValue: 'All' }) },
                    { id: 'unread', label: t('messaging:filter.unread', { defaultValue: 'Unread' }), value: unreadValue },
                    { id: 'played', label: t('messaging:filter.playedWith', { defaultValue: 'Played with' }) },
                  ]}
                />
              </div> : null}
            </>
          ) : null}
        </header>

        {/* ── The list ───────────────────────────────────────────────────── */}
        {/* §3.2 when the inbox is empty the region does not scroll and carries
            no bottom padding: the empty state owns the full height so its
            action can pin to the foot with no dead black beneath it. */}
        <div
          className={isEmptyInbox ? 'flex-1' : 'flex-1 overflow-y-auto'}
          style={{
            WebkitOverflowScrolling: 'touch',
            background: MSG.BLACK,
            minHeight: 0,
            paddingBottom: isEmptyInbox
              ? 0
              : 'calc(env(safe-area-inset-bottom, 0px) + 32px)',
          }}
        >
          {!hasActor || isLoading ? (
            <>
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonRow key={i} />
              ))}
            </>
          ) : error ? (
            <StateBlock
              testId="inbox-error"
              title={t('messaging:error.couldntLoadInbox', { defaultValue: "Couldn't load your messages" })}
              body={t('messaging:error.checkConnection', { defaultValue: 'Check your connection and try again.' })}
            >
              <button type="button" onClick={() => refetch()} className="active:opacity-60" style={OUTLINE_BTN}>
                {t('common:action.tryAgain', { defaultValue: 'Try again' })}
              </button>
            </StateBlock>
          ) : archivedView && visible.length === 0 ? (
            <StateBlock
              testId="inbox-archived-empty"
              title={t('messaging:archived.emptyTitle', { defaultValue: 'No archived conversations' })}
              body={t('messaging:archived.emptyBody', { defaultValue: 'Conversations you archive move here.' })}
            />
          ) : visible.length === 0 && searching ? (
            <StateBlock
              testId="inbox-no-match"
              title={t('messaging:search.noMatchTitle', { defaultValue: 'No conversations match' })}
              body={t('messaging:search.noMatchBody', { defaultValue: 'Search looks at names, group names and the last message.' })}
            >
              <button
                type="button"
                onClick={() => { setComposeQuery(query.trim()); setComposeOpen(true); }}
                className="active:opacity-60"
                style={OUTLINE_BTN}
              >
                {t('messaging:search.newTo', { query: query.trim(), defaultValue: `New message to \u201c${query.trim()}\u201d` })}
              </button>
            </StateBlock>
          ) : visible.length === 0 && filter === 'unread' ? (
            <StateBlock
              testId="inbox-unread-none"
              title={t('messaging:filter.unreadNone', { defaultValue: "You're all caught up" })}
              body={t('messaging:filter.unreadNoneBody', { defaultValue: 'Unread conversations show here.' })}
            />
          ) : visible.length === 0 && isFiltering ? (
            <div
              className="flex flex-col items-center justify-center text-center"
              style={{ padding: '72px 32px' }}
            >
              <p style={{ color: MSG.INK_2, fontSize: 14.5, fontWeight: 600, margin: 0 }}>
                {t('messaging:search.noResults')}
              </p>
            </div>
          ) : visible.length === 0 && archivedList.length === 0 ? (
            /* ADDENDUM — THE EMPTY STATE IS THE COMPOSE LIST, INLINE. */
            <InboxEmptyState onCompose={() => setComposeOpen(true)} />
          ) : (
            <div>
              {actor?.actorType === 'business' && !bannerDismissed && (
                <div style={{ padding: '12px 14px 4px' }}>
                  <div
                    className="ec-glass"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      padding: '12px 14px',
                      borderRadius: 12,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ ...MT.EYEBROW, color: MSG.INK, margin: 0 }}>
                        {t('messaging:banner.businessTitle')}
                      </p>
                      <p style={{ margin: '5px 0 0', fontSize: 13, color: MSG.INK_2, lineHeight: 1.45 }}>
                        {t('messaging:banner.businessBody')}
                      </p>
                      <button
                        type="button"
                        onClick={() => setComposeOpen(true)}
                        style={{
                          marginTop: 8,
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          color: MSG.INK,
                          fontSize: 12.5,
                          fontWeight: 700,
                        }}
                      >
                        {t('messaging:action.newMessage')}
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={t('messaging:action.dismiss')}
                      onClick={() => {
                        if (actor) {
                          safeLocalStorage.set(
                            `clbhouz_bizmsg_earlyaccess_dismissed_${actor.actorId}`,
                            'true',
                          );
                        }
                        setBannerDismissed(true);
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 4,
                        cursor: 'pointer',
                        color: MSG.INK_3,
                        display: 'inline-flex',
                        flexShrink: 0,
                      }}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              )}

              {visible.map((c) => (
                <ConversationRow
                  key={c.conversation_id}
                  conversation={c}
                  ground={groundOf(c)}
                  query={query}
                  sender={sendersLoading ? null : senders[c.conversation_id] ?? null}
                />
              ))}
              {!archivedView && !isFiltering && archivedList.length > 0 ? (
                <ArchivedRow count={archivedList.length} unread={archivedUnread} onOpen={() => navigate('/messages?view=archived')} label={t('messaging:archived.row', { defaultValue: 'Archived' })} />
              ) : null}
            </div>
          )}
        </div>

        <NewConversationSheet open={composeOpen} initialQuery={composeQuery} onClose={() => setComposeOpen(false)} />
      </div>
    </div>
  );
};

export default InboxV2Page;
