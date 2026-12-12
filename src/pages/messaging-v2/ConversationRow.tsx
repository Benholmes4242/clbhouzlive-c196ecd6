/**
 * Brief 158 §2/§12 — one inbox row. 52 avatar, names always INK, unread is a
 * bold INK preview, an INK time and an INK count pill at the end of line 2
 * (muted: #26262D with INK_2). A separator from x=81. The sender prefix
 * ("You: ", "Andrew: ") takes the preview's colour and weight; search marks
 * the first match in the name and the preview text (never the prefix) in
 * AMBER. A long press opens the row sheet (Mark as read, Mute, Archive, and
 * the destructive row in its own card with a two-tap confirmation).
 */

import React, { useCallback, useRef, useState } from 'react';
import { AccountName } from '@/features/pro-verification/AccountName';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/lib/toast';
import { showArchivedToast } from '@/hooks/messaging/archiveUndo';
import {
  BellOff,
  Bell,
  Archive,
  ArchiveRestore,
  LogOut,
  Trash2,
  CheckCheck,
} from 'lucide-react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useMessagingActor } from '@/hooks/messaging/useMessagingActor';
import { supabase } from '@/integrations/supabase/client';
import type { InboxConversation, InboxParticipant } from '@/types/messaging';
import { formatWeekdayShort, formatMonthShort, formatRelative } from '@/i18n/format';
import { MSG } from '@/features/messaging-dark/tokens';
import { GroupAvatar, otherFaces } from './GroupAvatar';
import { countPillColors, senderPrefix, splitFirstMatch, type LastSender } from './threadRules';
import { resolvePreview } from './messagePreview';
import type { SharedGround } from '@/hooks/messaging/useSharedGround';

const SHEET_INK = MSG.INK;
const SHEET_DANGER = MSG.DANGER;

interface Props {
  conversation: InboxConversation;
  /** Shared golf with the other member. Absent for groups and businesses. */
  ground?: SharedGround;
  /** Brief 158 §2 — the inbox search; the first match in name and preview is amber. */
  query?: string;
  /** Brief 158 §12 — the last message's sender; absent (or loading) means no prefix. */
  sender?: LastSender | null;
}

interface Identity {
  name: string;
  avatarUrl: string | null;
  userId: string;
  verified: boolean;
  isBusiness: boolean;
}

function resolveIdentity(
  c: InboxConversation,
  selfActorType: string | null,
  selfActorId: string | null,
): Identity {
  if (c.type === 'group') {
    return {
      name: c.title ?? 'Group',
      avatarUrl: c.avatar_url,
      userId: c.conversation_id,
      verified: false,
      isBusiness: false,
    };
  }
  const others = c.participants.filter(
    (p) => !(p.actor_type === selfActorType && p.actor_id === selfActorId),
  );
  const p: InboxParticipant | undefined = others[0] ?? c.participants[0];
  return {
    name: p?.name ?? p?.username ?? 'Unknown',
    avatarUrl: p?.avatar_url ?? null,
    userId: p?.actor_id ?? c.conversation_id,
    verified: !!p?.verified,
    isBusiness: p?.actor_type === 'business',
  };
}

export function formatStamp(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  const withinWeek = now.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000;
  if (withinWeek) return formatWeekdayShort(d);
  return `${String(d.getDate()).padStart(2, '0')} ${formatMonthShort(d)}`;
}

function farFutureIso(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 100);
  return d.toISOString();
}

/** §2.3 "Sundridge Park · 3 days ago", or "Business", or nothing at all. */
function resolveContext(
  identity: Identity,
  isGroup: boolean,
  ground: SharedGround | undefined,
  memberCount: number,
  t: (k: string, o?: Record<string, unknown>) => string,
): string | null {
  if (identity.isBusiness) return t('context.business', { defaultValue: 'Business' });
  if (isGroup) {
    return t('context.members', {
      count: memberCount,
      defaultValue: `${memberCount} members`,
    });
  }
  if (!ground || ground.count === 0) return null;
  if (ground.lastCourseName && ground.lastPlayDate) {
    return `${ground.lastCourseName} · ${formatRelative(ground.lastPlayDate)}`;
  }
  return t('context.roundsTogether', {
    count: ground.count,
    defaultValue: `${ground.count} rounds together`,
  });
}

/**
 * MS1 §5 — the inbox third line when the partner has shared rounds:
 * "{count} rounds together · you lead {w}–{l}" / "{name} leads {l}–{w}" /
 * "all square {w}–{l}", each ending "on gross", from the GROSS record (Brief 58 §4). The record part is ink/600.
 * When the record isn't loaded yet (outside the batch detail limit) the line
 * is the count alone. Returns null when there are no shared rounds, so the
 * caller keeps today's context line.
 */
export function inboxRecordLine(
  ground: SharedGround,
  rivalFirstName: string,
  t: (k: string, o?: Record<string, unknown>) => string,
): { count: string; record: string | null } {
  const count = t('context.roundsTogether', {
    count: ground.count,
    defaultValue: `${ground.count} rounds together`,
  });
  const rec = ground.record;
  if (!rec) return { count, record: null };
  const { w, l } = rec.gross;
  const record =
    w > l
      ? t('context.youLead', { w, l, defaultValue: `You lead ${w}–${l} on gross` })
      : l > w
        ? t('context.rivalLeads', {
            name: rivalFirstName,
            w: l,
            l: w,
            defaultValue: `${rivalFirstName} leads ${l}–${w} on gross`,
          })
        : t('context.allSquare', { w, l, defaultValue: `All square ${w}–${l} on gross` });
  return { count, record };
}

const Marked: React.FC<{ text: string; query?: string }> = ({ text, query }) => {
  const m = query ? splitFirstMatch(text, query) : null;
  if (!m) return <>{text}</>;
  return <>{m.before}<mark data-search-match style={{ background: 'transparent', color: MSG.AMBER }}>{m.match}</mark>{m.after}</>;
};

export const ConversationRow: React.FC<Props> = ({ conversation, ground, query, sender }) => {
  const { t } = useTranslation('messaging');
  const navigate = useNavigate();
  const actor = useMessagingActor();
  const qc = useQueryClient();
  const identity = resolveIdentity(
    conversation,
    actor?.actorType ?? null,
    actor?.actorId ?? null,
  );

  const unread = conversation.unread_count > 0;
  const time = formatStamp(conversation.last_message_at);
  const preview = resolvePreview(conversation, t as never);

  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const isGroup = conversation.type === 'group';
  const muted = !!conversation.is_muted;
  const archived = !!conversation.is_archived;
  const prefix = senderPrefix({ sender, preview, isGroup, selfActorType: actor?.actorType ?? null, selfActorId: actor?.actorId ?? null, t: t as never });
  const context = resolveContext(
    identity,
    isGroup,
    ground,
    conversation.participants.length,
    t as never,
  );
  const faces = otherFaces(conversation.participants, actor?.actorType ?? null, actor?.actorId ?? null);

  const invalidateInbox = useCallback(() => {
    if (!actor) return;
    qc.invalidateQueries({
      queryKey: ['messaging', 'inbox', actor.actorType, actor.actorId],
    });
    qc.invalidateQueries({ queryKey: ['messaging', 'inbox'] });
    qc.invalidateQueries({ queryKey: ['messaging', 'inbox-senders', actor.actorType, actor.actorId] });
  }, [qc, actor]);

  const handleMarkRead = useCallback(async () => {
    if (!actor) return;
    try {
      setBusy(true);
      const { data, error } = await supabase.rpc('get_thread', {
        p_conversation_id: conversation.conversation_id,
        p_before: null as unknown as string,
        p_limit: 1,
      });
      if (error) throw error;
      const newestId = ((data ?? []) as unknown as { id: string }[])[0]?.id;
      if (!newestId) throw new Error('no message');
      const { error: e2 } = await supabase.rpc('msg_mark_read', {
        p_conversation_id: conversation.conversation_id,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
        p_up_to_message_id: newestId,
      });
      if (e2) throw e2;
      invalidateInbox();
      qc.invalidateQueries({ queryKey: ['actor-unread-counts'], refetchType: 'all' });
      setMenuOpen(false);
    } catch (e) {
      console.error(e);
      toast.error(t('toast.markReadFailed', { defaultValue: "Couldn't mark as read" }));
    } finally {
      setBusy(false);
    }
  }, [actor, conversation.conversation_id, invalidateInbox, qc, t]);
  const handleToggleMute = useCallback(async () => {
    if (!actor) return;
    try {
      setBusy(true);
      const { error } = await supabase.rpc('msg_set_mute', {
        p_conversation_id: conversation.conversation_id,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
        p_until: muted ? null : farFutureIso(),
      });
      if (error) throw error;
      invalidateInbox();
      setMenuOpen(false);
    } catch (e) {
      console.error(e);
      toast.error('Could not update mute');
    } finally {
      setBusy(false);
    }
  }, [actor, conversation.conversation_id, muted, invalidateInbox]);

  const handleToggleArchive = useCallback(async () => {
    if (!actor) return;
    try {
      setBusy(true);
      const { error } = await supabase.rpc('msg_set_archive', {
        p_conversation_id: conversation.conversation_id,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
        p_archived: !archived,
      });
      if (error) throw error;
      invalidateInbox();
      setMenuOpen(false);
      if (!archived) {
        showArchivedToast({
          conversationId: conversation.conversation_id,
          actorType: actor.actorType,
          actorId: actor.actorId,
          labels: {
            archived: t('messaging:toast.archived', { defaultValue: 'Conversation archived' }),
            undo: t('messaging:toast.undo', { defaultValue: 'Undo' }),
          },
          onUndone: invalidateInbox,
        });
      }
    } catch (e) {
      console.error(e);
      toast.error('Could not update archive');
    } finally {
      setBusy(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, conversation.conversation_id, archived, invalidateInbox]);

  const handleLeaveOrDelete = useCallback(async () => {
    if (!actor) return;
    try {
      setBusy(true);
      const { error } = await supabase.rpc('msg_leave', {
        p_conversation_id: conversation.conversation_id,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
      });
      if (error) {
        toast.error(isGroup ? 'Could not leave group' : 'Could not delete conversation');
        return;
      }
      invalidateInbox();
      setMenuOpen(false);
    } catch (e) {
      console.error(e);
      toast.error(isGroup ? 'Could not leave group' : 'Could not delete conversation');
    } finally {
      setBusy(false);
    }
  }, [actor, conversation.conversation_id, isGroup, invalidateInbox]);

  // §2.4 the row's own long press replaces the per-row "..." button.
  const longPressRef = useRef<number | null>(null);
  const longFiredRef = useRef(false);
  const startPress = () => {
    longFiredRef.current = false;
    longPressRef.current = window.setTimeout(() => {
      longFiredRef.current = true;
      setConfirmLeave(false);
      setMenuOpen(true);
    }, 480);
  };
  const endPress = () => {
    if (longPressRef.current) window.clearTimeout(longPressRef.current);
    longPressRef.current = null;
  };

  const handleRowActivate = () => {
    if (menuOpen || longFiredRef.current) return;
    navigate(`/messages/${conversation.conversation_id}`);
  };


  const pill = countPillColors(muted);
  const sheetLine = unread
    ? t('unread', { count: conversation.unread_count, defaultValue: `${conversation.unread_count} unread` })
    : (ground && ground.count > 0 && !isGroup && !identity.isBusiness
        ? (() => { const l = inboxRecordLine(ground, identity.name.trim().split(/\s+/)[0] || identity.name, t as never); return l.record ? `${l.count} · ${l.record}` : l.count; })()
        : context ?? '');
  const avatar = (size: number) => (isGroup
    ? <GroupAvatar size={size} avatarUrl={identity.avatarUrl} id={identity.userId} name={identity.name} faces={faces} />
    : <SquircleAvatar src={identity.avatarUrl} userId={identity.userId} alt={identity.name} size={size} hairlineRing />);
  const armDanger = () => {
    if (!confirmLeave) {
      setConfirmLeave(true);
      setTimeout(() => setConfirmLeave(false), 3000);
      return;
    }
    void handleLeaveOrDelete();
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        className="msg-row msg-inbox-row"
        data-unread={unread ? 'true' : 'false'}
        onClick={handleRowActivate}
        onPointerDown={startPress}
        onPointerUp={endPress}
        onPointerCancel={endPress}
        onPointerLeave={endPress}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleRowActivate();
          }
        }}
        style={{ position: 'relative', height: 'auto', minHeight: 0, padding: '11px 16px', gap: 13, alignItems: 'center' }}
      >
        {avatar(52)}

        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <div className="flex items-center min-w-0" style={{ gap: 6 }}>
            <AccountName actorType={identity.isBusiness ? 'business' : 'personal'} actorId={isGroup ? null : identity.userId} verified={identity.verified}><span
              className="truncate"
              data-row-name
              style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-0.011em', lineHeight: '20px', color: MSG.INK, minWidth: 0 }}
            >
              <Marked text={identity.name} query={query} />
            </span></AccountName>
            {muted ? <BellOff size={13} style={{ color: MSG.INK_3, flexShrink: 0 }} /> : null}
            <span
              data-row-time
              style={{ marginLeft: 'auto', flexShrink: 0, fontSize: 12.5, fontVariantNumeric: 'tabular-nums', color: unread ? MSG.INK : MSG.INK_3, fontWeight: unread ? 600 : 400 }}
            >
              {time}
            </span>
          </div>

          <div className="flex items-center min-w-0" style={{ marginTop: 2, gap: 8 }}>
            <span
              className="truncate"
              data-row-preview
              style={{ flex: 1, minWidth: 0, fontSize: 14.5, lineHeight: 1.35, color: unread ? MSG.INK : MSG.INK_2, fontWeight: unread ? 600 : 400 }}
            >
              {/* Brief 165 §1c — the viewer's own group line reads with You. */}
              {prefix}<Marked text={sender?.you_line ? sender.you_line : preview} query={query} />
            </span>
            {unread ? (
              <span
                data-row-count
                className="inline-flex items-center justify-center"
                style={{
                  minWidth: 20, height: 20, padding: '0 6px', borderRadius: 10, flexShrink: 0,
                  fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums', lineHeight: '20px',
                  background: pill.background, color: pill.color,
                }}
              >
                {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
              </span>
            ) : null}
          </div>

          {ground && ground.count > 0 && !isGroup && !identity.isBusiness ? (
            (() => {
              const line = inboxRecordLine(
                ground,
                identity.name.trim().split(/\s+/)[0] || identity.name,
                t as never,
              );
              return (
                <span className="truncate" data-row-context style={{ marginTop: 3, fontSize: 12.5, color: MSG.INK_3, minWidth: 0, fontVariantNumeric: 'tabular-nums' }}>
                  {line.count}
                  {line.record ? (
                    <>
                      {' · '}
                      <em style={{ fontStyle: 'normal', color: MSG.INK_2, fontWeight: 600 }}>
                        {line.record}
                      </em>
                    </>
                  ) : null}
                </span>
              );
            })()
          ) : context ? (
            <span className="truncate" data-row-context style={{ marginTop: 3, fontSize: 12.5, color: MSG.INK_3, minWidth: 0 }}>
              {context}
            </span>
          ) : null}
        </div>
      </div>

      <BottomSheet
        open={menuOpen}
        onClose={() => {
          setMenuOpen(false);
          setConfirmLeave(false);
        }}
        zIndexBase={1500}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px 14px' }}>
          {avatar(40)}
          <div style={{ minWidth: 0 }}>
            <div className="truncate" style={{ fontSize: 16, fontWeight: 600, color: MSG.INK }}>{identity.name}</div>
            {sheetLine ? <div className="truncate" style={{ fontSize: 13, color: MSG.INK_3, marginTop: 1 }}>{sheetLine}</div> : null}
          </div>
        </div>
        <SheetCard>
          {unread ? (
            <ActionRow
              icon={<CheckCheck size={20} color={MSG.INK_2} />}
              label={t('menu.markRead', { defaultValue: 'Mark as read' })}
              onClick={() => void handleMarkRead()}
              disabled={busy}
            />
          ) : null}
          <ActionRow
            icon={muted ? <Bell size={20} color={MSG.INK_2} /> : <BellOff size={20} color={MSG.INK_2} />}
            label={muted ? 'Unmute' : 'Mute notifications'}
            onClick={() => void handleToggleMute()}
            disabled={busy}
          />
          <ActionRow
            icon={archived ? <ArchiveRestore size={20} color={MSG.INK_2} /> : <Archive size={20} color={MSG.INK_2} />}
            label={archived ? 'Unarchive' : 'Archive'}
            onClick={() => void handleToggleArchive()}
            disabled={busy}
          />
        </SheetCard>
        <SheetCard>
          <ActionRow
            icon={isGroup ? <LogOut size={20} color={SHEET_DANGER} /> : <Trash2 size={20} color={SHEET_DANGER} />}
            label={confirmLeave
              ? (isGroup ? t('menu.tapToLeave', { defaultValue: 'Tap again to leave' }) : t('menu.tapToDelete', { defaultValue: 'Tap again to delete' }))
              : (isGroup ? 'Leave group' : 'Delete conversation')}
            onClick={armDanger}
            disabled={busy}
            danger
            armed={confirmLeave}
          />
        </SheetCard>
        <p style={{ margin: '-6px 16px 0', paddingBottom: 32, fontSize: 13, color: MSG.INK_3 }}>
          {t('menu.deleteNote', { defaultValue: 'This removes the conversation from your messages.' })}
        </p>
      </BottomSheet>
    </>
  );
};

/** Brief 158 §2/§7 — a grouped card on the sheet: RAISED, radius 16, separators from x=50. */
export const SheetCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="msg-sheet-card" style={{ background: MSG.RAISED, borderRadius: 16, margin: '0 16px 14px', overflow: 'hidden' }}>
    {children}
  </div>
);

interface ActionRowProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  armed?: boolean;
}

const ActionRow: React.FC<ActionRowProps> = ({ icon, label, onClick, disabled, danger, armed }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="msg-sheet-row active:opacity-60"
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      height: 52,
      padding: '0 16px',
      width: '100%',
      background: armed ? MSG.DANGER_ROW : 'transparent',
      border: 'none',
      color: danger ? SHEET_DANGER : SHEET_INK,
      fontSize: 16,
      fontWeight: 500,
      textAlign: 'left',
      opacity: disabled ? 0.5 : 1,
      position: 'relative',
    }}
  >
    <span style={{ width: 20, height: 20, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {icon}
    </span>
    {label}
  </button>
);

export default ConversationRow;
