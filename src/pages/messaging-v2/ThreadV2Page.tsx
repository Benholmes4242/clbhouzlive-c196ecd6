import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccountName } from '@/features/pro-verification/AccountName';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, MoreVertical, ChevronDown } from 'lucide-react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { useThread } from '@/hooks/messaging/useThread';
import { useConversations } from '@/hooks/messaging/useConversations';
import { useConversationDetail } from '@/hooks/messaging/useConversationDetail';
import { useMessagingActor } from '@/hooks/messaging/useMessagingActor';
import { useSendMessage } from '@/hooks/messaging/useSendMessage';
import { removePending } from '@/hooks/messaging/threadCache';
import { useKeyboardHeight } from '@/hooks/messaging/useKeyboardHeight';
import { MessageBubble } from './MessageBubble';
import { Composer, type ComposerMode } from './Composer';
import { computeRuns, dayLabel, groupAlbums, seenLine as buildSeenLine, typingLine } from './threadRules';
import { useThreadReads } from '@/hooks/messaging/useThreadReads';
import { useMessageActions } from '@/hooks/messaging/useMessageActions';
import { useTypingPresence } from '@/hooks/messaging/useTypingPresence';
import { GroupAvatar, otherFaces } from './GroupAvatar';
import { ConversationSettingsSheet } from './ConversationSettingsSheet';
import type {
  ConversationDetail,
  ConversationMember,
  InboxConversation,
  InboxParticipant,
  ThreadMessage,
} from '@/types/messaging';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useSharedGroundOne } from '@/hooks/messaging/useSharedGround';
import { useRoundShareCards } from '@/hooks/messaging/useRoundShareCards';
import { RoundsTogetherToggle } from './RoundsTogetherToggle';
import { SharedGroundStrip } from './SharedGroundStrip';
import { HeadToHeadCard } from './HeadToHeadCard';
import { PlayingOffRail } from './PlayingOffRail';
import { compareRouteFor } from '@/components/friend-sheet/useMemberTapResolver';
import { formatDayMonthShortGB } from '@/i18n/format';
import { MSG } from '@/features/messaging-dark/tokens';
import '@/features/messaging-dark/messages-dark.css';



/**
 * Brief 158 §3/§4/§11 — the thread. Owns the reads query (the Seen line is
 * built here and handed to MessageBubble finished), the reply/edit composer
 * mode, typing presence, albums, day lines and jump-to-latest.
 */
const CANVAS = MSG.BLACK;
const INK = MSG.INK;
const SUB = MSG.INK_2;
const HINT = MSG.INK_3;
const HAIRLINE = MSG.RULE;


interface HeaderIdentity {
  name: string;
  avatarUrl: string | null;
  userId: string;
  verified: boolean;
  secondary: string;
}

function resolveHeaderFromDetail(
  detail: ConversationDetail,
  selfActorType: string | null,
  selfActorId: string | null,
): HeaderIdentity {
  if (detail.type === 'group') {
    return {
      name: detail.title ?? 'Group',
      avatarUrl: detail.avatar_url,
      userId: detail.conversation_id,
      verified: false,
      secondary: `${detail.members.length} ${detail.members.length === 1 ? 'member' : 'members'}`,
    };
  }
  const others = detail.members.filter(
    (m) => !(m.actor_type === selfActorType && m.actor_id === selfActorId),
  );
  const m: ConversationMember | undefined = others[0] ?? detail.members[0];
  return {
    name: m?.name ?? m?.username ?? 'Unknown',
    avatarUrl: m?.avatar_url ?? null,
    userId: m?.actor_id ?? detail.conversation_id,
    verified: !!m?.verified,
    secondary: m?.actor_type === 'business' ? 'Business' : '',
  };
}

function resolveHeaderFromInbox(
  conv: InboxConversation,
  selfActorType: string | null,
  selfActorId: string | null,
): HeaderIdentity {
  if (conv.type === 'group') {
    return {
      name: conv.title ?? 'Group',
      avatarUrl: conv.avatar_url,
      userId: conv.conversation_id,
      verified: false,
      secondary: `${conv.participants.length} members`,
    };
  }
  const others = conv.participants.filter(
    (p) => !(p.actor_type === selfActorType && p.actor_id === selfActorId),
  );
  const p: InboxParticipant | undefined = others[0] ?? conv.participants[0];
  return {
    name: p?.name ?? p?.username ?? 'Unknown',
    avatarUrl: p?.avatar_url ?? null,
    userId: p?.actor_id ?? conv.conversation_id,
    verified: !!p?.verified,
    secondary: p?.actor_type === 'business' ? 'Business' : '',
  };
}

function resolveHeaderIdentity(
  detail: ConversationDetail | null,
  conv: InboxConversation | null,
  selfActorType: string | null,
  selfActorId: string | null,
  firstIncoming: ThreadMessage | null,
): HeaderIdentity {
  if (detail) return resolveHeaderFromDetail(detail, selfActorType, selfActorId);
  if (conv) return resolveHeaderFromInbox(conv, selfActorType, selfActorId);
  if (firstIncoming) {
    return {
      name: firstIncoming.sender_name ?? 'Conversation',
      avatarUrl: firstIncoming.sender_avatar_url,
      userId: firstIncoming.sender_actor_id,
      verified: !!firstIncoming.sender_verified,
      secondary: firstIncoming.sender_actor_type === 'business' ? 'Business' : '',
    };
  }
  return { name: 'Conversation', avatarUrl: null, userId: '', verified: false, secondary: '' };
}


const SkeletonBubble: React.FC<{ side: 'left' | 'right'; w: number }> = ({ side, w }) => (
  <div
    className="w-full flex"
    style={{ justifyContent: side === 'right' ? 'flex-end' : 'flex-start', marginTop: 10, paddingLeft: side === 'left' ? 36 : 0 }}
  >
    <div style={{ width: `${w}%`, height: 36, borderRadius: 18, background: '#1C1C21' }} />
  </div>
);

const ThreadV2Page: React.FC = () => {
  const { t } = useTranslation(['messaging', 'common']);
  const { conversationId = '' } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const entryRef = useRef(location.state as { focusComposer?: boolean; returnTo?: string; returnState?: unknown } | null);

  // A draft handed over by useStartConversation (e.g. the handicap sync
  // nudge). Read ONCE into a ref, then clear the history entry's state so a
  // back-navigation or a refresh cannot re-seed a message the member has
  // already edited or sent.
  const seededDraftRef = useRef<string | undefined>(
    (location.state as { draft?: string } | null)?.draft,
  );
  useEffect(() => {
    if (!(location.state as { draft?: string } | null)?.draft) return;
    navigate(location.pathname, { replace: true, state: { returnTo: entryRef.current?.returnTo, returnState: entryRef.current?.returnState } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const actor = useMessagingActor();
  const { conversations } = useConversations();
  const conv = useMemo(
    () => conversations.find((c) => c.conversation_id === conversationId) ?? null,
    [conversations, conversationId],
  );
  const { detail } = useConversationDetail(conversationId || null);
  const {
    messages,
    fetchOlder,
    hasOlder,
    isLoading,
    isFetchingOlder,
    error,
    refetch,
  } = useThread(conversationId || null);
  const { retry } = useSendMessage(conversationId);
  // Brief 159 §2d — a thread you are no longer in.
  const notMember = !!error && (error as { message?: string }).message === 'not a member of this conversation';
  // MS3 §4 — one get_round_share_cards call per loaded page, keyed on sorted ids.
  const roundShareCards = useRoundShareCards(messages);
  const keyboardHeight = useKeyboardHeight();
  // Brief 159 §2a — the composer sits in the page flow, so only the keyboard
  // overlays the list; its height is tracked but never padded twice.
  const [, setComposerHeight] = useState(56);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const didInitialScrollRef = useRef(false);
  const lastMessageIdRef = useRef<string | null>(null);

  const handleRetry = useCallback(
    (clientId: string) => {
      void retry(clientId);
    },
    [retry],
  );
  const handleRemove = useCallback(
    (clientId: string) => { if (conversationId) removePending(conversationId, clientId); },
    [conversationId],
  );
  // Brief 159 §2b — pinned while within 80px of the bottom.
  const pinnedRef = useRef(true);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, []);

  // Pin to bottom on first load / new outgoing/incoming message.
  useEffect(() => {
    if (!messages.length) return;
    const el = scrollerRef.current;
    if (!el) return;
    const lastId = messages[messages.length - 1].id;
    if (!didInitialScrollRef.current) {
      el.scrollTop = el.scrollHeight;
      didInitialScrollRef.current = true;
      lastMessageIdRef.current = lastId;
      return;
    }
    if (lastId !== lastMessageIdRef.current) {
      const last = messages[messages.length - 1];
      // Brief 159 §2c — your own send scrolls down as soon as it appears.
      const mine = last.sender_actor_type === actor?.actorType && last.sender_actor_id === actor?.actorId;
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 200;
      if (nearBottom || mine) { el.scrollTop = el.scrollHeight; pinnedRef.current = true; }
      lastMessageIdRef.current = lastId;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  // Brief 159 §2b — keep the list pinned to the bottom while its content grows
  // (images and cards loading), until the member scrolls up.
  useEffect(() => {
    const el = scrollerRef.current;
    const content = contentRef.current;
    if (!el) return;
    const onScroll = () => { pinnedRef.current = el.scrollHeight - el.scrollTop - el.clientHeight <= 80; };
    el.addEventListener('scroll', onScroll, { passive: true });
    let ro: ResizeObserver | null = null;
    if (content && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => { if (pinnedRef.current) el.scrollTop = el.scrollHeight; });
      ro.observe(content);
    }
    return () => { el.removeEventListener('scroll', onScroll); ro?.disconnect(); };
  }, [isLoading, error]);

  // Load older on scroll near top; preserve scroll offset.
  const prevHeightRef = useRef<number>(0);
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = () => {
      if (el.scrollTop < 80 && hasOlder && !isFetchingOlder) {
        prevHeightRef.current = el.scrollHeight;
        void fetchOlder();
      }
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [fetchOlder, hasOlder, isFetchingOlder]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !prevHeightRef.current) return;
    const delta = el.scrollHeight - prevHeightRef.current;
    if (delta > 0) el.scrollTop = el.scrollTop + delta;
    prevHeightRef.current = 0;
  }, [messages.length]);

  const firstIncoming = useMemo(
    () =>
      messages.find(
        (m) =>
          !(
            m.sender_actor_type === actor?.actorType &&
            m.sender_actor_id === actor?.actorId
          ),
      ) ?? null,
    [messages, actor],
  );

  const header = resolveHeaderIdentity(
    detail,
    conv,
    actor?.actorType ?? null,
    actor?.actorId ?? null,
    firstIncoming,
  );

  const { flags, lastOutgoingIndex } = useMemo(
    () =>
      computeRuns(messages, actor?.actorType ?? null, actor?.actorId ?? null),
    [messages, actor],
  );

  // §4 / §4.2 the shared ground, from the RPC the compare sheet already uses.
  const { user } = useSupabaseSession();
  const isDirect = (detail?.type ?? conv?.type) === 'direct';
  const rivalUserId = useMemo(() => {
    if (!isDirect) return null;
    const members = (detail?.members ?? []) as ConversationMember[];
    const other =
      members.find(
        (m) => !(m.actor_type === actor?.actorType && m.actor_id === actor?.actorId),
      ) ?? null;
    if (other) return other.actor_type === 'personal' ? other.actor_id : null;
    const p = (conv?.participants ?? []).find(
      (x) => !(x.actor_type === actor?.actorType && x.actor_id === actor?.actorId),
    );
    return p?.actor_type === 'personal' ? p.actor_id : null;
  }, [isDirect, detail, conv, actor]);

  const { ground } = useSharedGroundOne(user?.id, rivalUserId);
  const rivalFirstName = (header.name ?? '').trim().split(/\s+/)[0] || header.name;

  // Viewer fixes §3: the header never carries a course photograph; it is the
  // plain dark canvas for every thread. The rounds rail starts collapsed each
  // time a thread opens (the page remounts per conversation id).
  const [roundsOpen, setRoundsOpen] = useState(false);
  useEffect(() => { setRoundsOpen(false); }, [conversationId]);
  const roundsShown = Math.min(ground.rounds.length, 12);

  // ── Brief 158 ───────────────────────────────────────────────────────────
  const isGroup = (detail?.type ?? conv?.type) === 'group';
  const selfActor = actor ? { actorType: actor.actorType, actorId: actor.actorId } : null;
  const reads = useThreadReads(conversationId || null);
  const { toggleReaction, editMessage, deleteMessage, hideMessage } = useMessageActions(conversationId, actor, user?.id ?? null);
  const [mode, setMode] = useState<ComposerMode | null>(null);
  useEffect(() => { setMode(null); }, [conversationId]);
  const selfMember = ((detail?.members ?? []) as ConversationMember[]).find((m) => m.actor_type === actor?.actorType && m.actor_id === actor?.actorId);
  const { typers, notifyTyping, clearActor } = useTypingPresence(conversationId || null, actor, { name: selfMember?.name ?? '', avatar_url: selfMember?.avatar_url ?? null });
  const typingText = typingLine(typers.map((x) => x.name), t as never);
  const albums = useMemo(() => groupAlbums(messages), [messages]);
  const lastSent = lastOutgoingIndex >= 0 ? messages[lastOutgoingIndex] : null;
  const seen = useMemo(() => {
    if (!lastSent || reads.isError || !reads.data) return null;
    return buildSeenLine({ message: lastSent, reads: reads.data, selfActorType: actor?.actorType ?? null, selfActorId: actor?.actorId ?? null, isGroup, t: t as never });
  }, [lastSent, reads.data, reads.isError, actor, isGroup, t]);

  // A message from a typer arrives: their typing ends at once.
  const newest = messages.length ? messages[messages.length - 1] : null;
  useEffect(() => {
    if (newest) clearActor(newest.sender_actor_type, newest.sender_actor_id);
  }, [newest, clearActor]);

  // §3 rule under the header once the list scrolls; §4 jump to latest.
  const [scrolled, setScrolled] = useState(false);
  const [awayFromBottom, setAwayFromBottom] = useState(false);
  const [newWhileAway, setNewWhileAway] = useState(0);
  const awayRef = useRef(false);
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = () => {
      setScrolled(el.scrollTop > 0);
      const away = el.scrollHeight - el.scrollTop - el.clientHeight > 200;
      awayRef.current = away;
      setAwayFromBottom(away);
      if (!away) setNewWhileAway(0);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);
  const seenNewestRef = useRef<string | null>(null);
  useEffect(() => {
    if (!newest) return;
    if (seenNewestRef.current && newest.id !== seenNewestRef.current && awayRef.current) {
      const mine = newest.sender_actor_type === actor?.actorType && newest.sender_actor_id === actor?.actorId;
      if (!mine) setNewWhileAway((n) => n + 1);
    }
    seenNewestRef.current = newest.id;
  }, [newest, actor]);
  const jumpToLatest = () => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    setNewWhileAway(0);
  };

  const onQuoteTap = useCallback((id: string) => {
    const el = scrollerRef.current?.querySelector(`[data-msg-id="${CSS.escape(id)}"]`);
    if (el) (el as HTMLElement).scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);
  const firstNameOf = (name: string | null | undefined) => (name ?? '').trim().split(/\s+/)[0] || (name ?? '');
  const onReply = useCallback((m: ThreadMessage) => {
    const isSelf = m.sender_actor_type === actor?.actorType && m.sender_actor_id === actor?.actorId;
    setMode({ kind: 'reply', message: m, isSelf, name: firstNameOf(m.sender_name) });
  }, [actor]);
  const onEdit = useCallback((m: ThreadMessage) => setMode({ kind: 'edit', message: m }), []);
  const onDelete = useCallback((m: ThreadMessage) => { void deleteMessage(m.id); }, [deleteMessage]);
  const onHide = useCallback((m: ThreadMessage) => { void hideMessage(m.id); }, [hideMessage]);
  const onToggleReaction = useCallback((m: ThreadMessage, emoji: string) => { void toggleReaction(m, emoji); }, [toggleReaction]);
  const groupFaces = otherFaces(
    ((detail?.members ?? conv?.participants ?? []) as Array<{ actor_type: string; actor_id: string; name: string | null; avatar_url: string | null }>),
    actor?.actorType ?? null,
    actor?.actorId ?? null,
  );


  return (
    <div
      className="messages-root flex flex-col"
      style={{
        background: CANVAS,
        color: INK,
        width: '100%',
      }}
    >
      {/* §5 HEADER: plain dark canvas (viewer fixes §3: no photograph), avatar,
          name, and the golf you have played together. */}
      <header
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: CANVAS,
          flexShrink: 0,
          borderBottom: `0.5px solid ${scrolled ? HAIRLINE : 'transparent'}`,
        }}
      >

        <div style={{ position: 'relative' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 47px) + 2px)',
              paddingBottom: 8,
              paddingLeft: 4,
              paddingRight: 4,
            }}
          >
            <button
              type="button"
              aria-label={t('a11y.back')}
              onClick={() => {
                // Prefer real back so we don't push a duplicate /messages entry
                // and trap the user in an inbox ↔ thread loop.
                if (entryRef.current?.returnTo?.startsWith('/admin-v2/users')) navigate(entryRef.current.returnTo, { replace: true, state: entryRef.current.returnState });
                else if (window.history.length > 1) navigate(-1);
                else navigate('/messages', { replace: true });
              }}
              className="active:opacity-60"
              style={{
                width: 40,
                height: 40,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                color: INK,
              }}
            >
              <ChevronLeft size={24} />
            </button>
            <div
              className="flex items-center gap-2.5 flex-1 min-w-0 active:opacity-60"
              data-testid="thread-identity"
              onClick={() => setSettingsOpen(true)}
              style={{ cursor: 'pointer' }}
            >
              {isGroup ? (
                <GroupAvatar size={36} avatarUrl={header.avatarUrl} id={header.userId} name={header.name} faces={groupFaces} />
              ) : (
                <SquircleAvatar
                  src={header.avatarUrl}
                  userId={header.userId}
                  alt={header.name}
                  size={36}
                  hairlineRing
                />
              )}
              <div className="flex flex-col min-w-0" style={{ gap: 1 }}>
                <div className="flex items-center gap-1.5 min-w-0">
                  {/* MS1 §2 — the thread name is 17px/600. */}
                  <AccountName actorType={header.secondary === 'Business' ? 'business' : 'personal'} actorId={isDirect ? header.userId : null} verified={header.verified}><span
                    className="truncate"
                    style={{ color: INK, fontSize: 17, fontWeight: 600, lineHeight: '20px', letterSpacing: '-0.012em' }}
                  >
                    {header.name}
                  </span></AccountName>
                </div>
                {/* MS1 §2 — "{count} rounds together · last {d MMM}"; Brief 158 §3: only when non-empty. */}
                {(() => {
                  const sub = ground.count > 0
                    ? ground.lastPlayDate
                      ? t('messaging:header.roundsTogetherLast', {
                          count: ground.count,
                          date: formatDayMonthShortGB(ground.lastPlayDate),
                          defaultValue: `${ground.count} rounds together · last ${formatDayMonthShortGB(ground.lastPlayDate)}`,
                        })
                      : t('messaging:header.roundsTogether', {
                          count: ground.count,
                          defaultValue: `${ground.count} rounds together`,
                        })
                    : header.secondary;
                  return sub ? (
                    <span data-testid="thread-sub" style={{ fontSize: 12.5, fontWeight: 400, color: HINT, lineHeight: '16px', fontVariantNumeric: 'tabular-nums' }}>{sub}</span>
                  ) : null;
                })()}
              </div>
            </div>
            <button
              type="button"
              aria-label={t('a11y.more')}
              className="active:opacity-60"
              onClick={() => setSettingsOpen(true)}
              style={{
                width: 40,
                height: 40,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                color: SUB,
              }}
            >
              <MoreVertical size={20} />
            </button>
          </div>

          {/* §4.1 NO SHARED ROUNDS -> NO STRIP. MS1 §3 — the head-to-head card
              sits above the strip; the thread already has a compare route via
              ConversationSettingsSheet, so the card opens it. */}
          {isDirect ? (
            <>
              {ground.record ? (
                <HeadToHeadCard
                  record={ground.record}
                  rivalFirstName={rivalFirstName}
                  onOpen={rivalUserId ? () => navigate(compareRouteFor(rivalUserId)) : undefined}
                  foot={roundsShown > 0 ? <RoundsTogetherToggle count={roundsShown} open={roundsOpen} onToggle={() => setRoundsOpen(o => !o)} controlsId="thread-rounds-rail" /> : null}
                />
              ) : null}
              {roundsOpen || !ground.record ? <div id="thread-rounds-rail"><SharedGroundStrip ground={ground} rivalFirstName={rivalFirstName} /></div> : null}
            </>
          ) : (detail?.type ?? conv?.type) === 'group' ? (
            <PlayingOffRail
              members={(detail?.members ?? []) as ConversationMember[]}
              viewerActorType={actor?.actorType ?? null}
              viewerActorId={actor?.actorId ?? null}
            />
          ) : null}
        </div>
      </header>

      <div className="flex-1 min-h-0" style={{ position: 'relative', zIndex: 0 }}>

        <div
          ref={scrollerRef}
          data-pad-bottom={keyboardHeight + 12}
          className="overflow-y-auto"
          style={{
            position: 'relative',
            height: '100%',
            padding: '8px 12px 12px 12px',
            paddingBottom: `calc(${keyboardHeight + 12}px + env(safe-area-inset-bottom, 0px))`,
            WebkitOverflowScrolling: 'touch',
          }}
        >
        {isLoading ? (
          <div className="flex flex-col">
            <SkeletonBubble side="left" w={55} />
            <SkeletonBubble side="right" w={40} />
            <SkeletonBubble side="left" w={65} />
            <SkeletonBubble side="right" w={35} />
            <SkeletonBubble side="left" w={45} />
          </div>
        ) : notMember ? (
          <div
            className="flex flex-col items-center justify-center text-center"
            data-testid="thread-not-member"
            style={{ padding: '80px 24px', gap: 0 }}
          >
            <p style={{ color: INK, fontSize: 17, fontWeight: 700, margin: 0 }}>
              {t('messaging:thread.notMemberTitle', { defaultValue: "You're no longer in this conversation" })}
            </p>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              className="active:opacity-60"
              style={{ marginTop: 18, color: INK, fontSize: 14, fontWeight: 700, padding: '10px 18px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.25)', background: 'transparent' }}
            >
              {t('messaging:thread.backToMessages', { defaultValue: 'Back to messages' })}
            </button>
          </div>
        ) : error ? (
          <div
            className="flex flex-col items-center justify-center text-center"
            data-testid="thread-error"
            style={{ padding: '80px 24px', gap: 0 }}
          >
            <p style={{ color: INK, fontSize: 17, fontWeight: 700, margin: 0 }}>
              {t('messaging:error.couldntLoadThread', { defaultValue: "Couldn't load this conversation" })}
            </p>
            <p style={{ color: SUB, fontSize: 14, margin: '6px 0 0', lineHeight: 1.45 }}>
              {t('messaging:error.checkConnection', { defaultValue: 'Check your connection and try again.' })}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="active:opacity-60"
              style={{ marginTop: 18, color: INK, fontSize: 14, fontWeight: 700, padding: '10px 18px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.25)', background: 'transparent' }}
            >
              {t('common:action.tryAgain', { defaultValue: 'Try again' })}
            </button>
          </div>
        ) : messages.length === 0 ? (
          (() => {
            const isGroup = (detail?.type ?? conv?.type) === 'group';
            const hasName = header.name && header.name !== 'Conversation' && header.name !== 'Unknown';
            // §4.5 THE EMPTY THREAD SAYS WHAT YOU HAVE IN COMMON. The golf you
            // have already played together is a better opener than "say hello".
            const commonGround =
              !isGroup && ground.count > 0 && ground.lastCourseName
                ? t('messaging:empty.threadCommonGround', {
                    name: rivalFirstName,
                    count: ground.count,
                    course: ground.lastCourseName,
                    defaultValue: `You and ${rivalFirstName} have played ${ground.count} rounds together, most recently at ${ground.lastCourseName}.`,
                  })
                : null;
            const subtitle =
              commonGround ??
              (isGroup
                ? hasName
                  ? t('messaging:empty.threadStartGroup', { name: header.name })
                  : t('messaging:empty.threadStartGroupGeneric')
                : hasName
                  ? t('messaging:empty.threadStartWith', { name: header.name })
                  : t('messaging:empty.threadStart'));
            return (
              /* ADDENDUM §1.4 — NO GENERIC GLYPH. The empty thread says what the
                 two of you have in common, or says plainly there are no
                 messages yet. It does not draw a speech bubble. */
              <div
                className="flex flex-col items-center justify-center text-center"
                style={{ padding: '96px 24px', gap: 8 }}
              >
                <p
                  style={{
                    color: INK,
                    fontSize: 17,
                    fontWeight: 700,
                    margin: 0,
                    lineHeight: '22px',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {t('messaging:empty.sayHello')}
                </p>
                <p
                  style={{
                    color: SUB,
                    fontSize: 14,
                    margin: 0,
                    lineHeight: 1.5,
                    maxWidth: 260,
                  }}
                >
                  {subtitle}
                </p>
              </div>
            );

          })()
        ) : (
          <div ref={contentRef}>
            {isFetchingOlder ? (
              <div
                className="flex justify-center"
                style={{ padding: '8px 0', color: HINT, fontSize: 12 }}
              >
                {t('common:state.loading')}
              </div>
            ) : null}
            {albums.map((group) => {
              const i = group[0];
              const m = messages[i];
              const f = flags[i];
              const lastF = flags[group[group.length - 1]];
              const isAlbum = group.length > 1;
              const holdsLastSent = group.includes(lastOutgoingIndex);
              return (
                <React.Fragment key={m.id}>
                  {f.startsDay ? (
                    <div data-day-line style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: HINT, margin: '18px 0 6px' }}>
                      {dayLabel(new Date(m.created_at), new Date(), t as never)}
                    </div>
                  ) : null}
                  <MessageBubble
                    message={m}
                    isOutgoing={f.isOutgoing}
                    isFirstOfRun={f.isFirstOfRun}
                    isLastOfRun={lastF.isLastOfRun}
                    showTicks={f.isOutgoing && holdsLastSent}
                    seenLine={holdsLastSent ? seen : null}
                    onRetry={handleRetry}
                    onRemove={handleRemove}
                    roundShareCard={roundShareCards[m.id]}
                    isGroup={isGroup}
                    selfActor={selfActor}
                    album={isAlbum ? group.map((k) => messages[k]) : undefined}
                    onToggleReaction={onToggleReaction}
                    onReply={onReply}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onHide={onHide}
                    onQuoteTap={onQuoteTap}
                  />
                </React.Fragment>
              );
            })}
            {typers.length > 0 ? (
              <div data-testid="typing-indicator" style={{ marginTop: 10, paddingLeft: 16 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                  <SquircleAvatar src={typers[0].avatar_url} userId={typers[0].actor_type === 'personal' ? typers[0].actor_id : undefined} alt={typers[0].name} size={28} hairlineRing />
                  <div className="msg-glass-theirs" style={{ borderRadius: 20, padding: '13px 14px', display: 'flex', gap: 4 }}>
                    <span className="msg-typing-dot" />
                    <span className="msg-typing-dot" />
                    <span className="msg-typing-dot" />
                  </div>
                </div>
                {isGroup && typingText ? (
                  <div style={{ fontSize: 11.5, color: HINT, margin: '5px 0 0 36px' }}>{typingText}</div>
                ) : null}
              </div>
            ) : null}
            <div ref={bottomAnchorRef} />
          </div>
        )}
        </div>
        {awayFromBottom ? (
          <button
            type="button"
            data-testid="jump-to-latest"
            aria-label={t('messaging:a11y.jumpToLatest', { defaultValue: 'Jump to latest' })}
            onClick={jumpToLatest}
            className="active:opacity-60"
            style={{ position: 'absolute', right: 14, bottom: 14 + keyboardHeight, width: 42, height: 42, borderRadius: 21, background: MSG.RAISED, border: `1px solid ${MSG.EDGE}`, color: INK, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0, zIndex: 2 }}
          >
            <ChevronDown size={20} />
            {newWhileAway > 0 ? (
              <span style={{ position: 'absolute', top: -6, right: -6, minWidth: 20, height: 20, borderRadius: 10, padding: '0 5px', background: INK, color: MSG.BLACK, fontSize: 11.5, fontWeight: 700, lineHeight: '20px', boxShadow: `0 0 0 2px ${MSG.BLACK}`, fontVariantNumeric: 'tabular-nums' }}>
                {newWhileAway}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>


      {notMember ? null : <Composer
        conversationId={conversationId}
        initialText={seededDraftRef.current}
        focusOnOpen={entryRef.current?.focusComposer}
        onHeightChange={setComposerHeight}
        onAfterSend={scrollToBottom}
        mode={mode}
        onCancelMode={() => setMode(null)}
        onEditSubmit={editMessage}
        onTyping={notifyTyping}
      />}

      <ConversationSettingsSheet
        open={settingsOpen}
        conversationId={conversationId}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
};

export default ThreadV2Page;

