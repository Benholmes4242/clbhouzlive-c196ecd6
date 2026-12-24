import { compareRouteFor } from '@/components/friend-sheet/useMemberTapResolver';
/**
 * ADDENDUM TO BRIEF_MESSAGES_DARK — THE THREAD DETAILS SHEET.
 *
 * §1.1 IT WAS LIGHT over a dark thread. It is dark now and sits A STEP LIGHTER
 *      than the canvas (EC.PANEL over MSG.BLACK) so it reads as a layer above.
 * §1.3 IT WAS THIN. Avatar, name, three utility actions — no route to the
 *      person and no route to compare, on a thread with someone you may have
 *      played a hundred rounds with. Both routes exist in the app already; this
 *      sheet opens them rather than rebuilding either.
 * §2   IT IS A UTILITY SHEET AND RESTRAINT IS THE DESIGN. It does NOT become a
 *      profile and it does NOT rebuild the compare sheet. The relationship
 *      figures are ONE SUMMARY CARD WITH A DOOR, never a panel.
 * §3.1 NO SHARED GOLF -> NO SUMMARY CARD AND NO COMPARE ROW. The row is
 *      absent, not disabled.
 * §3.2 A BUSINESS THREAD carries no handicap index and no compare: name,
 *      handle, the word Business, and the conversation's own actions.
 * §4   DESTRUCTIVE STAYS RED. In this app red also means UNDER PAR, and that
 *      collision is recorded as a decision: a destructive action that does not
 *      look destructive is worse. If it ever changes it changes app-wide.
 * §5   AMBER ONLY ON THE MEMBER'S OWN FIGURE in the head-to-head — one usage in
 *      this file. Verified badges on this sheet are ink, not amber.
 *
 * SHARED MEDIA: there is no per-conversation media surface in the app, so the
 * row is absent rather than built here.
 *
 * Unchanged: mute / archive / block / leave / delete behaviour and their
 * confirmations, the group member management RPCs, the routes View profile and
 * Compare navigate to, the compare sheet itself, and the token module.
 */

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AccountName } from '@/features/pro-verification/AccountName';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/lib/toast';
import { showArchivedToast } from '@/hooks/messaging/archiveUndo';
import {
  Bell,
  BellOff,
  Archive,
  ArchiveRestore,
  LogOut,
  Pencil,
  Plus,
  MoreHorizontal,
  X,
  Check,
  Trash2,
  ChevronRight,
  User,
  Ban,
  GitCompareArrows,
  Camera,
  Image as ImageIcon,
} from 'lucide-react';
import { uploadGroupPhoto } from './groupPhotoUpload';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { DiscardDraftDialog } from '@/components/ui/DiscardDraftDialog';
import { useDraftDismissGuard } from '@/components/ui/useDraftDismissGuard';

import { MsgSheetHeader } from './MsgSheetHeader';
import { GroupAvatar, otherFaces } from './GroupAvatar';
import { Switch } from '@/components/ui/switch';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import {
  useEntityPickerSearch,
  type PersonResult,
  type BusinessResult,
} from '@/features/search-v2/hooks/useEntityPickerSearch';
import { useMessagingActor } from '@/hooks/messaging/useMessagingActor';
import { useConversationDetail } from '@/hooks/messaging/useConversationDetail';
import { useConversations } from '@/hooks/messaging/useConversations';
import { useSharedGroundOne } from '@/hooks/messaging/useSharedGround';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useFriendLeaderboard } from '@/lib/whs/hooks';
import { useBlockActions } from '@/hooks/useBlockActions';
import { supabase } from '@/integrations/supabase/client';
import { MSG, MT, FIGS } from '@/features/messaging-dark/tokens';
import type { Json } from '@/integrations/supabase/types';
import type { ConversationMember, MemberRole } from '@/types/messaging';

/** Brief 158 §7 — grouped cards are RAISED on the sheet canon. */
const RAISED = MSG.RAISED;
const INK = MSG.INK;
const SUB = MSG.INK_2;
const HINT = MSG.INK_3;
const AMBER = MSG.AMBER;
const DANGER = MSG.DANGER;
const HAIRLINE = MSG.RULE;

interface Props {
  open: boolean;
  conversationId: string;
  onClose: () => void;
}

type Candidate = {
  actor_type: 'personal' | 'business';
  actor_id: string;
  name: string;
  avatar_url: string | null;
};

const roleLabel = (r: MemberRole): string | null =>
  r === 'owner' ? 'Owner' : r === 'admin' ? 'Admin' : null;

const ConversationSettingsSheet: React.FC<Props> = ({ open, conversationId, onClose }) => {
  const { t } = useTranslation(['messaging', 'common']);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const actor = useMessagingActor();
  const { user } = useSupabaseSession();
  const { detail, members, isLoading, refetch } = useConversationDetail(
    open ? conversationId : null,
  );
  const { conversations } = useConversations();
  const inboxRow = useMemo(
    () => conversations.find((c) => c.conversation_id === conversationId) ?? null,
    [conversations, conversationId],
  );
  const muted = !!inboxRow?.is_muted;
  const archived = !!inboxRow?.is_archived;

  const me = useMemo<ConversationMember | null>(() => {
    if (!actor) return null;
    return (
      members.find(
        (m) => m.actor_type === actor.actorType && m.actor_id === actor.actorId,
      ) ?? null
    );
  }, [members, actor]);

  const myRole: MemberRole = me?.role ?? 'member';
  const isOwner = myRole === 'owner';
  const isAdmin = myRole === 'owner' || myRole === 'admin';
  const isGroup = detail?.type === 'group';

  const [titleEdit, setTitleEdit] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [rowMenu, setRowMenu] = useState<string | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  // Two-tap confirm for remove-member, keyed BY MEMBER so confirming on one
  // member can never fire the removal of another.
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const invalidateAll = useCallback(() => {
    void refetch();
    qc.invalidateQueries({ queryKey: ['messaging', 'inbox'] });
  }, [refetch, qc]);

  const runRpc = useCallback(
    async <T,>(fn: () => Promise<T>, errMsg: string): Promise<T | null> => {
      try {
        setBusy(true);
        const res = await fn();
        invalidateAll();
        return res;
      } catch (e) {
        console.error(e);
        toast.error(errMsg);
        return null;
      } finally {
        setBusy(false);
      }
    },
    [invalidateAll],
  );

  const handleSaveTitle = useCallback(async () => {
    if (!actor || !detail || titleEdit == null) return;
    const trimmed = titleEdit.trim();
    if (!trimmed) {
      setTitleEdit(null);
      return;
    }
    await runRpc(async () => {
      const { error } = await supabase.rpc('msg_update_group', {
        p_conversation_id: conversationId,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
        p_title: trimmed,
        // Brief 165 §2e — null keeps the photo; never re-send it with a rename.
        p_avatar_url: null,
      });
      if (error) throw error;
    }, 'Could not update group');
    setTitleEdit(null);
  }, [actor, detail, titleEdit, runRpc, conversationId]);

  /* Brief 165 §2b–§2d — the group photo. Admins only; the menu stacks above
     Details. A chosen file shows at once under a wash with a spinner, then
     compress → R2 → msg_update_group; any failure reverts the avatar and shows
     the fixed toast, never server text. '' removes the photo. */
  const [photoMenu, setPhotoMenu] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement | null>(null);

  const invalidatePhoto = useCallback(async () => {
    const tasks: Promise<unknown>[] = [
      refetch(),
      qc.invalidateQueries({ queryKey: ['messaging', 'detail', conversationId] }),
      qc.invalidateQueries({ queryKey: ['messaging', 'inbox'] }),
      qc.invalidateQueries({ queryKey: ['messaging', 'inbox-senders'] }),
      qc.invalidateQueries({ queryKey: ['messaging', 'thread', conversationId] }),
    ];
    await Promise.allSettled(tasks);
  }, [refetch, qc, conversationId]);

  const photoFailed = useCallback(() => {
    toast.error(t('messaging:groupPhoto.failed', { defaultValue: "Couldn't change the photo. Check your connection and try again." }));
  }, [t]);

  const setGroupPhoto = useCallback(async (avatarUrl: string) => {
    if (!actor) throw new Error('no-actor');
    const { error } = await supabase.rpc('msg_update_group', {
      p_conversation_id: conversationId,
      p_as_actor_type: actor.actorType,
      p_as_actor_id: actor.actorId,
      p_title: null,
      p_avatar_url: avatarUrl,
    });
    if (error) throw error;
  }, [actor, conversationId]);

  const handleChoosePhoto = useCallback(() => {
    // Open the picker inside the tap itself (iPhone requires the gesture).
    photoInput.current?.click();
    setPhotoMenu(false);
  }, []);

  const handlePhotoFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = '';
    if (!file || photoPreview) return;
    const local = typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : '';
    setPhotoPreview(local || 'pending');
    try {
      const url = await uploadGroupPhoto(file);
      await setGroupPhoto(url);
      await invalidatePhoto();
    } catch (err) {
      console.error(err);
      photoFailed();
    } finally {
      setPhotoPreview(null);
      if (local) URL.revokeObjectURL?.(local);
    }
  }, [photoPreview, setGroupPhoto, invalidatePhoto, photoFailed]);

  const handleRemovePhoto = useCallback(async () => {
    setPhotoMenu(false);
    try {
      await setGroupPhoto('');
      await invalidatePhoto();
    } catch (err) {
      console.error(err);
      photoFailed();
    }
  }, [setGroupPhoto, invalidatePhoto, photoFailed]);

  const handleSetRole = useCallback(
    async (target: ConversationMember, role: 'admin' | 'member') => {
      if (!actor) return;
      await runRpc(async () => {
        const { error } = await supabase.rpc('msg_set_role', {
          p_conversation_id: conversationId,
          p_as_actor_type: actor.actorType,
          p_as_actor_id: actor.actorId,
          p_target_actor_type: target.actor_type,
          p_target_actor_id: target.actor_id,
          p_role: role,
        });
        if (error) throw error;
      }, 'Could not update role');
      setRowMenu(null);
    },
    [actor, conversationId, runRpc],
  );

  const handleRemove = useCallback(
    async (target: ConversationMember) => {
      if (!actor) return;
      await runRpc(async () => {
        const { error } = await supabase.rpc('msg_remove_member', {
          p_conversation_id: conversationId,
          p_as_actor_type: actor.actorType,
          p_as_actor_id: actor.actorId,
          p_target_actor_type: target.actor_type,
          p_target_actor_id: target.actor_id,
        });
        if (error) throw error;
      }, 'Could not remove member');
      setRowMenu(null);
    },
    [actor, conversationId, runRpc],
  );

  // Clear the remove confirm whenever the row menu closes or opens on a
  // different member — a pending confirm never outlives its own menu.
  React.useEffect(() => {
    setConfirmRemove((cur) => (rowMenu === null || rowMenu !== cur ? null : cur));
  }, [rowMenu]);

  const handleAddMembers = useCallback(
    async (picks: Candidate[]) => {
      if (!actor || picks.length === 0) return;
      const payload = picks.map((p) => ({
        actor_type: p.actor_type,
        actor_id: p.actor_id,
      }));
      await runRpc(async () => {
        const { error } = await supabase.rpc('msg_add_members', {
          p_conversation_id: conversationId,
          p_as_actor_type: actor.actorType,
          p_as_actor_id: actor.actorId,
          p_members: payload as unknown as Json,
        });
        if (error) throw error;
      }, 'Could not add members');
      setAddOpen(false);
    },
    [actor, conversationId, runRpc],
  );

  const handleToggleMute = useCallback(async () => {
    if (!actor || !detail) return;
    const nextUntil = muted ? null : farFutureIso();
    await runRpc(async () => {
      const { error } = await supabase.rpc('msg_set_mute', {
        p_conversation_id: conversationId,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
        p_until: nextUntil,
      });
      if (error) throw error;
    }, 'Could not update mute');
  }, [actor, detail, conversationId, runRpc, muted]);

  const handleToggleArchive = useCallback(async () => {
    if (!actor || !detail) return;
    const next = !archived;
    const ok = await runRpc(async () => {
      const { error } = await supabase.rpc('msg_set_archive', {
        p_conversation_id: conversationId,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
        p_archived: next,
      });
      if (error) throw error;
      return true;
    }, 'Could not update archive');
    if (ok && next) {
      showArchivedToast({
        conversationId,
        actorType: actor.actorType,
        actorId: actor.actorId,
        labels: {
          archived: t('messaging:toast.archived', { defaultValue: 'Conversation archived' }),
          undo: t('messaging:toast.undo', { defaultValue: 'Undo' }),
        },
        onUndone: invalidateAll,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, detail, conversationId, runRpc, archived]);

  const handleLeave = useCallback(async () => {
    if (!actor) return;
    try {
      setBusy(true);
      const { error } = await supabase.rpc('msg_leave', {
        p_conversation_id: conversationId,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
      });
      if (error) {
        toast.error('Could not leave group');
        return;
      }
      qc.invalidateQueries({ queryKey: ['messaging', 'inbox'] });
      onClose();
      navigate('/messages');
    } catch (e) {
      console.error(e);
      toast.error('Could not leave group');
    } finally {
      setBusy(false);
    }
  }, [actor, conversationId, qc, navigate, onClose]);

  const handleDeleteGroup = useCallback(async () => {
    if (!actor) return;
    try {
      setBusy(true);
      const { error } = await supabase.rpc('msg_delete_group', {
        p_conversation_id: conversationId,
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
      });
      if (error) {
        toast.error('Could not delete group');
        return;
      }
      qc.invalidateQueries({ queryKey: ['messaging', 'inbox'] });
      onClose();
      navigate('/messages');
    } catch (e) {
      console.error(e);
      toast.error('Could not delete group');
    } finally {
      setBusy(false);
    }
  }, [actor, conversationId, qc, navigate, onClose]);

  // For DMs, derive identity for the header
  const dmOther = useMemo<ConversationMember | null>(() => {
    if (!detail || detail.type !== 'direct' || !actor) return null;
    return (
      members.find(
        (m) => !(m.actor_type === actor.actorType && m.actor_id === actor.actorId),
      ) ?? null
    );
  }, [detail, members, actor]);

  const isBusinessThread = dmOther?.actor_type === 'business';
  const rivalUserId = !isGroup && !isBusinessThread ? dmOther?.actor_id ?? null : null;

  // §3b — the summary card's two facts. Shared rounds are already cached by the
  // thread strip, so this sheet adds no query on an opened thread.
  const { ground } = useSharedGroundOne(user?.id, open ? rivalUserId : null);
  const hasSharedGolf = !!rivalUserId && ground.count > 0 && ground.rounds.length > 0;

  // Brief 159 §5 — the same deduplicated record HeadToHeadCard prints.
  const h2h = ground.record ? { mine: ground.record.gross.w, theirs: ground.record.gross.l } : null;

  // §3a — THEIR HANDICAP INDEX. Read from the circle leaderboard the handicap
  // surfaces already fill; a member outside the circle simply has no line.
  const { data: circle } = useFriendLeaderboard(rivalUserId ? user?.id : undefined);
  const rivalIndex = useMemo(() => {
    if (!rivalUserId) return null;
    const row = (circle ?? []).find((r) => r.friend_user_id === rivalUserId);
    return row?.friend_handicap_index ?? null;
  }, [circle, rivalUserId]);

  const { blockUser } = useBlockActions({ currentUserId: user?.id ?? '' });

  const headerTitle = isGroup ? detail?.title ?? 'Group' : dmOther?.name ?? 'Conversation';
  const headerAvatar = isGroup ? detail?.avatar_url ?? null : dmOther?.avatar_url ?? null;
  const headerId = isGroup ? detail?.conversation_id ?? '' : dmOther?.actor_id ?? '';

  const goProfile = useCallback(() => {
    if (!dmOther) return;
    onClose();
    if (dmOther.actor_type === 'business') {
      navigate(`/business/${dmOther.actor_id}`);
      return;
    }
    navigate(`/profile/${dmOther.username ?? dmOther.actor_id}`);
  }, [dmOther, navigate, onClose]);

  const goCompare = useCallback(() => {
    if (!rivalUserId) return;
    onClose();
    navigate(compareRouteFor(rivalUserId));
  }, [rivalUserId, navigate, onClose]);

  const handleBlock = useCallback(async () => {
    if (!rivalUserId && !dmOther) return;
    if (dmOther?.actor_type !== 'personal') return;
    try {
      setBusy(true);
      const blocked = await blockUser(dmOther.actor_id);
      if (!blocked) return;
      onClose();
      navigate('/messages');
    } finally {
      setBusy(false);
    }
  }, [blockUser, dmOther, rivalUserId, navigate, onClose]);

  /* BRIEF_SHEET_BACK_BEHAVIOUR_02 §3 — DRAFT-HOLDING SHEET (one field).
     Everything else here commits on tap; the group-name editor is the single
     piece of member-authored text that a dismissal would lose. Dirty only when
     the editor is open AND the text differs from the saved title — opening the
     editor and changing nothing is not a draft. Both dismiss controls (header
     close, backdrop/Escape/history back) go through `requestClose`. */
  const titleDirty = titleEdit != null && titleEdit.trim() !== (detail?.title ?? '').trim();
  const { requestClose, confirmOpen, discard, keepEditing } = useDraftDismissGuard(titleDirty, onClose);

  return (
    <BottomSheet
      open={open}
      onClose={requestClose}
      zIndexBase={1500}
    >
      <DiscardDraftDialog
        open={confirmOpen}
        onKeepEditing={keepEditing}
        onDiscard={discard}
        zIndex={1600}
      />
      <MsgSheetHeader title={t('messaging:sheet.detailsTitle', { defaultValue: 'Details' })} onClose={requestClose} />

      <div style={{ paddingBottom: 28 }}>
        {isLoading || !detail ? (
          <div style={{ padding: '4px 16px 20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              <div style={{ width: 84, height: 84, borderRadius: '34%', background: '#1C1C21' }} />
              <div style={{ width: 140, height: 13, borderRadius: 6, background: '#1C1C21' }} />
              <div style={{ width: 92, height: 11, borderRadius: 5, background: '#1C1C21' }} />
            </div>
            <div style={{ height: 156, borderRadius: 16, background: '#1C1C21' }} />
          </div>
        ) : (
          <>
            {/* WHO */}
            <div data-testid="details-identity" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '0 16px 18px' }}>
              {isGroup && isAdmin ? (
                <button
                  type="button"
                  data-group-photo-button
                  aria-label={t('messaging:groupPhoto.change', { defaultValue: 'Change group photo' })}
                  onClick={() => { if (!photoPreview) setPhotoMenu(true); }}
                  className="active:opacity-60"
                  style={{ position: 'relative', width: 84, height: 84, flex: 'none', padding: 0, border: 'none', background: 'transparent', borderRadius: '34%', cursor: 'pointer' }}
                >
                  {photoPreview ? (
                    <span data-group-photo-uploading style={{ position: 'absolute', inset: 0, borderRadius: '34%', overflow: 'hidden', background: '#1C1C21', display: 'block' }}>
                      {photoPreview !== 'pending' ? (
                        <img src={photoPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : null}
                      <span data-group-photo-wash style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,12,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span data-group-photo-spinner aria-hidden className="animate-spin" style={{ width: 22, height: 22, borderRadius: '50%', border: '2.4px solid rgba(248,250,252,0.28)', borderTopColor: INK, boxSizing: 'border-box', display: 'inline-block' }} />
                      </span>
                    </span>
                  ) : (
                    <>
                      <GroupAvatar size={84} avatarUrl={headerAvatar} id={headerId} name={headerTitle} faces={otherFaces(members, actor?.actorType ?? null, actor?.actorId ?? null)} />
                      <span data-group-photo-badge aria-hidden style={{ position: 'absolute', right: -3, bottom: -3, width: 28, height: 28, borderRadius: '50%', background: MSG.RAISED, boxShadow: `0 0 0 2px ${MSG.BLACK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: MSG.INK }}>
                        <Camera size={14} strokeWidth={2.2} />
                      </span>
                    </>
                  )}
                </button>
              ) : isGroup ? (
                <GroupAvatar size={84} avatarUrl={headerAvatar} id={headerId} name={headerTitle} faces={otherFaces(members, actor?.actorType ?? null, actor?.actorId ?? null)} />
              ) : (
                <SquircleAvatar src={headerAvatar} userId={headerId} alt={headerTitle} size={84} hairlineRing />
              )}
              {isGroup && isAdmin && titleEdit != null ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', maxWidth: 320 }}>
                  <input
                    autoFocus
                    value={titleEdit}
                    onChange={(e) => setTitleEdit(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void handleSaveTitle();
                      if (e.key === 'Escape') setTitleEdit(null);
                    }}
                    className="msg-composer-field"
                    style={{ flex: 1, height: 44, borderRadius: 13, background: RAISED, border: 'none', padding: '0 14px', fontSize: 15.5, color: INK, caretColor: INK, outline: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={handleSaveTitle}
                    disabled={busy}
                    className="active:opacity-60"
                    style={{ background: INK, color: MSG.BLACK, border: 'none', borderRadius: 999, height: 38, padding: '0 18px', fontSize: 14.5, fontWeight: 700 }}
                  >
                    {t('common:action.save')}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <AccountName actorType={dmOther?.actor_type} actorId={isGroup ? null : dmOther?.actor_id} verified={!isGroup && dmOther?.verified}><span style={{ fontSize: 21, fontWeight: 700, letterSpacing: '-0.02em', color: INK }}>
                    {headerTitle}
                  </span></AccountName>
                  {isGroup && isAdmin ? (
                    <button
                      type="button"
                      onClick={() => setTitleEdit(detail.title ?? '')}
                      aria-label={t('messaging:a11y.editTitle')}
                      className="active:opacity-60"
                      style={{ background: 'transparent', border: 'none', color: HINT, padding: 4 }}
                    >
                      <Pencil size={16} />
                    </button>
                  ) : null}
                </div>
              )}
              <span data-testid="details-sub" style={{ fontSize: 13.5, color: HINT, ...FIGS }}>
                {isGroup
                  ? t('messaging:context.members', { count: members.length, defaultValue: `${members.length} members` })
                  : [
                      dmOther?.username ? `@${dmOther.username}` : null,
                      isBusinessThread
                        ? t('messaging:context.business', { defaultValue: 'Business' })
                        : rivalIndex != null ? `Index ${rivalIndex.toFixed(1)}` : null,
                    ].filter(Boolean).join(' · ')}
              </span>
            </div>

            {/* THE SUMMARY CARD — absent with no shared golf. */}
            {hasSharedGolf ? (
              <SheetCard>
                <div style={{ display: 'flex', alignItems: 'stretch', gap: 16, padding: '14px 16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
                    <span style={LABEL}>{t('messaging:details.roundsTogether', { defaultValue: 'Rounds together' })}</span>
                    <span style={FIGURE}>{ground.count}</span>
                  </div>
                  {h2h ? <>
                  <div style={{ width: '0.5px', background: 'rgba(255,255,255,0.12)' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
                    <span style={LABEL}>{t('messaging:details.headToHead', { defaultValue: 'Head to head' })}</span>
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                      <span data-testid="details-h2h-you" style={{ ...FIGURE, color: AMBER }}>{h2h.mine}</span>
                      <span style={{ ...FIGURE, color: HINT }}>–</span>
                      <span data-testid="details-h2h-them" style={FIGURE}>{h2h.theirs}</span>
                    </span>
                  </div>
                  </> : null}
                </div>
                <ActionRow
                  icon={<GitCompareArrows size={20} color={SUB} />}
                  label={t('messaging:details.compare', { defaultValue: 'Compare' })}
                  onClick={goCompare}
                  chevron
                  topEdge
                />
              </SheetCard>
            ) : null}

            <SheetCard>
              {!isGroup && dmOther ? (
                <ActionRow icon={<User size={20} color={SUB} />} label={t('messaging:details.viewProfile', { defaultValue: 'View profile' })} onClick={goProfile} chevron />
              ) : null}
              <ActionRow
                icon={<BellOff size={20} color={SUB} />}
                label={t('messaging:details.mute', { defaultValue: 'Mute notifications' })}
                onClick={handleToggleMute}
                disabled={busy}
                trailing={<Switch checked={muted} onCheckedChange={() => handleToggleMute()} disabled={busy} aria-label={t('messaging:details.mute', { defaultValue: 'Mute notifications' })} onClick={(e) => e.stopPropagation()} />}
              />
              <ActionRow
                icon={archived ? <ArchiveRestore size={20} color={SUB} /> : <Archive size={20} color={SUB} />}
                label={archived ? 'Unarchive conversation' : 'Archive conversation'}
                onClick={handleToggleArchive}
                disabled={busy}
              />
            </SheetCard>

            <SheetCard>
              {!isGroup && dmOther?.actor_type === 'personal' ? (
                <ActionRow
                  icon={<Ban size={20} color={DANGER} />}
                  label={confirmBlock ? 'Tap again to confirm' : t('messaging:details.block', { name: (dmOther.name ?? '').trim().split(/\s+/)[0], defaultValue: `Block ${(dmOther.name ?? '').trim().split(/\s+/)[0]}` })}
                  onClick={() => {
                    if (!confirmBlock) {
                      setConfirmBlock(true);
                      setTimeout(() => setConfirmBlock(false), 3000);
                      return;
                    }
                    void handleBlock();
                  }}
                  disabled={busy}
                  danger
                  armed={confirmBlock}
                />
              ) : null}
              {isGroup ? (
                <>
                  <ActionRow
                    icon={<LogOut size={20} color={DANGER} />}
                    label={confirmLeave ? 'Tap again to confirm' : 'Leave group'}
                    onClick={() => {
                      if (!confirmLeave) {
                        setConfirmLeave(true);
                        setTimeout(() => setConfirmLeave(false), 3000);
                        return;
                      }
                      void handleLeave();
                    }}
                    disabled={busy}
                    danger
                    armed={confirmLeave}
                  />
                  {isOwner ? (
                    <ActionRow
                      icon={<Trash2 size={20} color={DANGER} />}
                      label={confirmDelete ? 'Tap again to confirm' : 'Delete group'}
                      onClick={() => {
                        if (!confirmDelete) {
                          setConfirmDelete(true);
                          setTimeout(() => setConfirmDelete(false), 3000);
                          return;
                        }
                        void handleDeleteGroup();
                      }}
                      disabled={busy}
                      danger
                      armed={confirmDelete}
                    />
                  ) : null}
                </>
              ) : (
                <ActionRow
                  icon={<Trash2 size={20} color={DANGER} />}
                  label={confirmLeave ? 'Tap again to confirm' : 'Delete conversation'}
                  onClick={() => {
                    if (!confirmLeave) {
                      setConfirmLeave(true);
                      setTimeout(() => setConfirmLeave(false), 3000);
                      return;
                    }
                    void handleLeave();
                  }}
                  disabled={busy}
                  danger
                  armed={confirmLeave}
                />
              )}
            </SheetCard>

            {/* Members (groups only) */}
            {isGroup ? (
              <>
                <div style={{ ...MT.EYEBROW, letterSpacing: '0.14em', color: INK, padding: '2px 16px 6px' }}>
                  {t('messaging:list.members')}
                </div>
                <div className="msg-member-card" style={{ background: RAISED, borderRadius: 16, margin: '0 16px 14px' }}>
                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => setAddOpen(true)}
                      className="msg-member-row active:opacity-60"
                      style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, height: 56, padding: '0 16px', width: '100%', background: 'transparent', border: 'none', color: INK, textAlign: 'left' }}
                    >
                      <span style={{ width: 36, height: 36, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Plus size={20} color={INK} />
                      </span>
                      <span style={{ fontSize: 16, fontWeight: 500 }}>{t('messaging:action.addPeople')}</span>
                    </button>
                  ) : null}
                  {members.map((m) => {
                    const key = `${m.actor_type}:${m.actor_id}`;
                    const isSelf = actor && m.actor_type === actor.actorType && m.actor_id === actor.actorId;
                    const isTargetOwner = m.role === 'owner';
                    const canActOnRow = !!isAdmin && !isSelf && !isTargetOwner;
                    const canPromoteDemote = isOwner && !isSelf && !isTargetOwner;
                    const canRemove = canActOnRow;
                    const showMenu = canRemove || canPromoteDemote;
                    return (
                      <div key={key} className="msg-member-row" style={{ display: 'flex', alignItems: 'center', gap: 12, height: 56, padding: '0 16px', position: 'relative' }}>
                        <SquircleAvatar src={m.avatar_url} userId={m.actor_id} alt={m.name ?? 'Member'} size={36} hairlineRing />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                            <AccountName actorType={m.actor_type} actorId={m.actor_id} verified={m.verified}><span
                              style={{ fontSize: 16, fontWeight: 500, color: INK, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            >
                              {m.name ?? m.username ?? 'Member'}
                              {isSelf ? ' (You)' : ''}
                            </span></AccountName>
                          </div>
                          {roleLabel(m.role) ? <div style={{ fontSize: 13, color: HINT }}>{roleLabel(m.role)}</div> : null}
                        </div>
                        {showMenu ? (
                          <button
                            type="button"
                            onClick={() => setRowMenu(rowMenu === key ? null : key)}
                            aria-label={t('messaging:a11y.memberActions')}
                            className="active:opacity-60"
                            style={{ background: 'transparent', border: 'none', color: HINT, padding: 6 }}
                          >
                            <MoreHorizontal size={18} />
                          </button>
                        ) : null}
                        {rowMenu === key && showMenu ? (
                          <div style={{ position: 'absolute', top: 44, right: 12, background: RAISED, border: `1px solid ${MSG.EDGE}`, borderRadius: 12, minWidth: 180, padding: 6, zIndex: 20 }}>
                            {canPromoteDemote ? (
                              <button type="button" onClick={() => handleSetRole(m, m.role === 'admin' ? 'member' : 'admin')} disabled={busy} style={menuItemStyle(INK)}>
                                {m.role === 'admin' ? 'Remove admin' : 'Make admin'}
                              </button>
                            ) : null}
                            {canRemove ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirmRemove !== key) {
                                    setConfirmRemove(key);
                                    setTimeout(() => setConfirmRemove((cur) => (cur === key ? null : cur)), 3000);
                                    return;
                                  }
                                  void handleRemove(m);
                                }}
                                disabled={busy}
                                style={menuItemStyle(DANGER)}
                              >
                                {confirmRemove === key ? 'Remove?' : t('messaging:action.removeFromGroup')}
                              </button>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : null}
          </>
        )}
      </div>

      <AddPeopleSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        existingKeys={new Set(members.map((m) => `${m.actor_type}:${m.actor_id}`))}
        onConfirm={(picks) => void handleAddMembers(picks)}
      />

      {isGroup && isAdmin ? (
        <>
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            data-group-photo-input
            onChange={(e) => void handlePhotoFile(e)}
            style={{ display: 'none' }}
          />
          <BottomSheet open={photoMenu} onClose={() => setPhotoMenu(false)} zIndexBase={1700}>
            <div data-group-photo-menu style={{ padding: '8px 16px 16px' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: MSG.INK }}>
                {t('messaging:groupPhoto.title', { defaultValue: 'Group photo' })}
              </div>
              <div style={{ fontSize: 13, color: MSG.INK_3, marginTop: 2 }}>
                {t('messaging:groupPhoto.sub', { defaultValue: 'Everyone in the group sees it.' })}
              </div>
            </div>
            <div style={{ background: MSG.RAISED, borderRadius: 16, margin: '0 16px 14px', overflow: 'hidden' }}>
              <button type="button" onClick={handleChoosePhoto} className="active:opacity-60" style={photoRowStyle(MSG.INK)}>
                <ImageIcon size={20} color={MSG.INK_2} aria-hidden style={{ flex: 'none' }} />
                <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>{t('messaging:groupPhoto.choose', { defaultValue: 'Choose a photo' })}</span>
              </button>
            </div>
            {detail?.avatar_url ? (
              <div style={{ background: MSG.RAISED, borderRadius: 16, margin: '0 16px 14px', overflow: 'hidden' }}>
                <button type="button" onClick={() => void handleRemovePhoto()} className="active:opacity-60" style={photoRowStyle(MSG.DANGER)}>
                  <Trash2 size={20} color={MSG.DANGER} aria-hidden style={{ flex: 'none' }} />
                  <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>{t('messaging:groupPhoto.remove', { defaultValue: 'Remove photo' })}</span>
                </button>
              </div>
            ) : null}
          </BottomSheet>
        </>
      ) : null}
    </BottomSheet>
  );
};

/** Brief 165 §2b — one photo-menu row (min-height 52, padding 0 16px, gap 14). */
function photoRowStyle(color: string): React.CSSProperties {
  return {
    display: 'flex', alignItems: 'center', gap: 14, minHeight: 52, padding: '0 16px', width: '100%',
    background: 'transparent', border: 'none', color, fontSize: 16, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer',
  };
}

const LABEL: React.CSSProperties = { fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: MSG.INK_3 };
const FIGURE: React.CSSProperties = { fontSize: 22, fontWeight: 700, letterSpacing: '-0.03em', color: MSG.INK, fontVariantNumeric: 'tabular-nums' };

/** Brief 158 §7 — a grouped card: RAISED, radius 16, rows 52 with separators from x=50. */
const SheetCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="msg-sheet-card" style={{ background: RAISED, borderRadius: 16, margin: '0 16px 14px', overflow: 'hidden' }}>{children}</div>
);

function menuItemStyle(color: string): React.CSSProperties {
  return {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    padding: '11px 12px',
    background: 'transparent',
    border: 'none',
    color,
    fontSize: 14,
    fontWeight: 600,
    borderRadius: 8,
  };
}

interface ActionRowProps {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  chevron?: boolean;
  armed?: boolean;
  trailing?: React.ReactNode;
  /** The Compare row inside the summary card carries a RULE top edge. */
  topEdge?: boolean;
}
const ActionRow: React.FC<ActionRowProps> = ({ icon, label, sub, onClick, disabled, danger, chevron, armed, trailing, topEdge }) => (
  <div
    role="button"
    tabIndex={disabled ? -1 : 0}
    aria-disabled={disabled || undefined}
    onClick={() => { if (!disabled) onClick(); }}
    onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClick(); } }}
    className="msg-sheet-row active:opacity-60"
    style={{
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      minHeight: 52,
      padding: '0 16px',
      width: '100%',
      background: armed ? MSG.DANGER_ROW : 'transparent',
      borderTop: topEdge ? `0.5px solid ${MSG.RULE}` : undefined,
      color: danger ? DANGER : INK,
      textAlign: 'left',
      cursor: disabled ? 'default' : 'pointer',
      opacity: disabled && !trailing ? 0.5 : 1,
    }}
  >
    <span style={{ width: 20, height: 20, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</span>
    <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontSize: 16, fontWeight: 500 }}>{label}</span>
      {sub ? <span style={{ fontSize: 13, color: HINT }}>{sub}</span> : null}
    </span>
    {trailing ?? null}
    {chevron ? <ChevronRight size={16} color={HINT} /> : null}
  </div>
);

// ============ helpers ============

function farFutureIso(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 100);
  return d.toISOString();
}

// ============ Add people sub-sheet (§1.1 — dark too) ============

interface AddPeopleSheetProps {
  open: boolean;
  onClose: () => void;
  existingKeys: Set<string>;
  onConfirm: (picks: Candidate[]) => void;
}

const AddPeopleSheet: React.FC<AddPeopleSheetProps> = ({
  open,
  onClose,
  existingKeys,
  onConfirm,
}) => {
  const { t } = useTranslation(['messaging', 'common']);
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, 250);
  const [selected, setSelected] = useState<Candidate[]>([]);

  const { people, businesses } = useEntityPickerSearch({
    query: debounced,
    enabled: open && debounced.trim().length > 0,
    limit: 8,
  });

  const results: Candidate[] = useMemo(() => {
    const p: Candidate[] = (people ?? []).map((pp: PersonResult) => ({
      actor_type: 'personal',
      actor_id: pp.id,
      name: pp.display_name,
      avatar_url: pp.avatar_url,
    }));
    const b: Candidate[] = (businesses ?? []).map((bb: BusinessResult) => ({
      actor_type: 'business',
      actor_id: bb.id,
      name: bb.name,
      avatar_url: bb.logo_url,
    }));
    return [...p, ...b].filter((c) => !existingKeys.has(`${c.actor_type}:${c.actor_id}`));
  }, [people, businesses, existingKeys]);

  const toggle = (c: Candidate) => {
    setSelected((prev) => {
      const idx = prev.findIndex(
        (s) => s.actor_type === c.actor_type && s.actor_id === c.actor_id,
      );
      if (idx >= 0) {
        const next = prev.slice();
        next.splice(idx, 1);
        return next;
      }
      return [...prev, c];
    });
  };

  const isSel = (c: Candidate) =>
    selected.some((s) => s.actor_type === c.actor_type && s.actor_id === c.actor_id);

  const handleAdd = () => {
    if (selected.length === 0) return;
    onConfirm(selected);
    setSelected([]);
    setQuery('');
  };

  const handleClose = () => {
    setSelected([]);
    setQuery('');
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      zIndexBase={1600}
    >
      <MsgSheetHeader title={t('messaging:action.addPeople')} onClose={handleClose} />
      <div style={{ /* canon: sheet surface */ paddingBottom: 16 }}>
        {selected.length > 0 ? (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '10px 16px 4px' }}>
            {selected.map((s) => (
              <button
                key={`${s.actor_type}:${s.actor_id}`}
                type="button"
                onClick={() => toggle(s)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: RAISED,
                  color: INK,
                  border: 'none',
                  borderRadius: 999,
                  padding: '6px 10px',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <AccountName actorType={s.actor_type} actorId={s.actor_id}>{s.name}</AccountName>
                <X size={12} />
              </button>
            ))}
          </div>
        ) : null}

        <div style={{ padding: '8px 16px' }}>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('messaging:search.peopleAnd')}
            className="msg-input msg-composer-field"
            style={{
              width: '100%',
              height: 44,
              borderRadius: 13,
              background: RAISED,
              padding: '0 14px',
              fontSize: 15.5,
              color: INK,
              outline: 'none',
            }}
          />
        </div>

        <div style={{ maxHeight: '45dvh', overflowY: 'auto' }}>
          {results.map((c) => {
            const sel = isSel(c);
            return (
              <button
                key={`${c.actor_type}:${c.actor_id}`}
                type="button"
                onClick={() => toggle(c)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '11px 16px',
                  width: '100%',
                  background: sel ? RAISED : 'transparent',
                  border: 'none',
                  textAlign: 'left',
                }}
              >
                <SquircleAvatar
                  src={c.avatar_url}
                  userId={c.actor_id}
                  alt={c.name}
                  size={42}
                  hairlineRing
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...MT.NAME, color: INK, fontWeight: 700 }}><AccountName actorType={c.actor_type} actorId={c.actor_id}>{c.name}</AccountName></div>
                  {c.actor_type === 'business' ? (
                    <div style={{ ...MT.CONTEXT, color: HINT }}>
                      {t('messaging:context.business', { defaultValue: 'Business' })}
                    </div>
                  ) : null}
                </div>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 999,
                    border: sel ? 'none' : '1.5px solid #3A3A42',
                    background: sel ? INK : 'transparent',
                    color: MSG.BLACK,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {sel ? <Check size={14} strokeWidth={2.5} /> : null}
                </div>
              </button>
            );
          })}
          {query.trim().length > 0 && results.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', ...MT.CONTEXT, color: HINT }}>
              {t('messaging:search.noResults')}
            </div>
          ) : null}
        </div>

        <div style={{ padding: 16 }}>
          <button
            type="button"
            onClick={handleAdd}
            disabled={selected.length === 0}
            style={{
              width: '100%',
              background: selected.length === 0 ? '#26262D' : INK,
              color: selected.length === 0 ? HINT : MSG.BLACK,
              border: 'none',
              borderRadius: 14,
              padding: '13px 16px',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            {selected.length > 0
              ? t('messaging:addSheet.addWithCount', { count: selected.length })
              : t('messaging:addSheet.addZero')}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default ConversationSettingsSheet;
export { ConversationSettingsSheet };
