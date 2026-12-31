import { AccountName } from '@/features/pro-verification/AccountName';
/**
 * ADDENDUM TO BRIEF_MESSAGES_DARK — THE COMPOSE SHEET.
 *
 * §1.1 IT WAS LIGHT. A white sheet rising over #05070A was the one transition
 *      inside Messages nobody chose. It is dark now, and it sits A STEP LIGHTER
 *      than the canvas (EC.PANEL over MSG.BLACK) so it reads as a layer above
 *      rather than the same plane.
 *
 * §1.2 THE CONTEXT LINE IS WHERE AND WHEN, NEVER A COUNT. Shared-round counts
 *      are PAIRING-BASED and not deduped (a day where both players post two
 *      rounds counts four), and on a compose sheet recency is the useful fact
 *      anyway: "who did I just play with", not "who have I played most". The
 *      course and date come from the SAME cache the thread strip already fills
 *      (['whs-shared-rounds', ...]) — no new shape of query.
 *
 * §3.1 A ROW WITH NO CONTEXT CARRIES NO LINE. Never a dash, never a
 *      placeholder, never a fabricated course.
 * §3.2 SELECTION IS VISIBLE ON THE WHOLE ROW — the row lifts to the panel tone
 *      and the tick fills.
 * §4   THE ACTION IS WHITE WHEN ENABLED, and the footer says what is selected,
 *      naming a GROUP before it is created.
 * §6   NO AMBER ANYWHERE. Everyone on this sheet is someone else.
 *
 * Unchanged: multi-select behaviour, msg_start_direct / msg_create_group, the
 * search query and its ranking/debounce, the token module, the typeface.
 */

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/lib/toast';
import { X, Check, Camera } from 'lucide-react';
import { uploadGroupPhoto } from './groupPhotoUpload';
/* RAISED field set: the sheet paints RAISED #181F28, a ground LIGHTER than the
   canvas, where 6% stops reading as a well. Explicit import by design — the
   canon never computes this from context. See lib/tokens/field.ts. */
import { BottomSheet } from '@/components/ui/BottomSheet';
import { MsgSheetHeader } from './MsgSheetHeader';
import { splitFirstMatch } from './threadRules';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import {
  useEntityPickerSearch,
  type PersonResult,
  type BusinessResult,
} from '@/features/search-v2/hooks/useEntityPickerSearch';
import { useMessagingActor } from '@/hooks/messaging/useMessagingActor';
import { usePlayedWith } from '@/hooks/messaging/usePlayedWith';
import { useSharedGroundBatch } from '@/hooks/messaging/useSharedGround';
import { useLastFourball, type FourballMember } from '@/hooks/messaging/useLastFourball';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { canActorMessage } from '@/hooks/messaging/canActorMessage';
import { supabase } from '@/integrations/supabase/client';
import { MSG, MT } from '@/features/messaging-dark/tokens';
import type { Json } from '@/integrations/supabase/types';

/** Brief 158 §7 — RAISED: a selected row, the fields, the four-ball card. */
const RAISED = MSG.RAISED;

/** How many played-with rows may fetch their course/date. */
const CONTEXT_CAP = 8;

type Candidate = {
  actor_type: 'personal' | 'business';
  actor_id: string;
  name: string;
  avatar_url: string | null;
  verified?: boolean;
};

/** "Broadstone · 12 Aug" — or nothing at all (§3.1). */
function formatWhen(dateISO: string | null): string | null {
  if (!dateISO) return null;
  const d = new Date(dateISO);
  if (Number.isNaN(d.getTime())) return null;
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

const RowSkeleton: React.FC = () => (
  <div style={{ padding: '0 16px' }}>
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 0',
          borderBottom: `0.5px solid ${MSG.RULE}`,
        }}
      >
        <div style={{ width: 44, height: 44, borderRadius: '34%', background: '#1C1C21' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ height: 13, width: '40%', borderRadius: 6, background: '#1C1C21' }} />
          <div style={{ height: 11, width: '58%', borderRadius: 5, background: '#1C1C21' }} />
        </div>
      </div>
    ))}
  </div>
);

interface NewConversationSheetProps {
  open: boolean;
  onClose: () => void;
  /** Brief 158 §2 — prefill the search (inbox "New message to …"). */
  initialQuery?: string;
}

const NewConversationSheet: React.FC<NewConversationSheetProps> = ({ open, onClose, initialQuery }) => {
  const { t } = useTranslation('messaging');
  const navigate = useNavigate();
  const actor = useMessagingActor();
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (open && initialQuery) setQuery(initialQuery);
  }, [open, initialQuery]);
  const debounced = useDebouncedValue(query, 250);
  const [selected, setSelected] = useState<Candidate[]>([]);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  /* Brief 165 §2f — the optional group photo, uploaded on Start before the
     group exists; an upload failure keeps the sheet and everything in it. */
  const [groupPhoto, setGroupPhoto] = useState<{ file: File; url: string } | null>(null);
  const [startingWithPhoto, setStartingWithPhoto] = useState(false);
  const groupPhotoInput = useRef<HTMLInputElement | null>(null);

  const { user } = useSupabaseSession();
  const playedWith = usePlayedWith(user?.id, open);
  // MS2 §2 — the last round's playing partners, for the four-ball card.
  const fourball = useLastFourball(user?.id, open);

  // Where and when, from the thread strip's own cache keys.
  const playedIds = useMemo(
    () => playedWith.members.slice(0, CONTEXT_CAP).map((m) => m.userId),
    [playedWith.members],
  );
  const { byUserId } = useSharedGroundBatch(user?.id, playedIds, CONTEXT_CAP);

  /** §3.1 course and date if we hold it, else nothing. Never a count. */
  const contextFor = useCallback(
    (userId: string): string | null => {
      const g = byUserId[userId];
      if (!g?.lastCourseName) return null;
      const when = formatWhen(g.lastPlayDate);
      return when ? `${g.lastCourseName} · ${when}` : g.lastCourseName;
    },
    [byUserId],
  );

  const { people, businesses, isLoading } = useEntityPickerSearch({
    query: debounced,
    enabled: open && debounced.trim().length > 0,
    limit: 8,
  });

  const candidates: Candidate[] = useMemo(() => {
    const personActors: Candidate[] = (people ?? []).map((p: PersonResult) => ({
      actor_type: 'personal',
      actor_id: p.id,
      name: p.display_name,
      avatar_url: p.avatar_url,
      verified: p.verified,
    }));
    const bizActors: Candidate[] = (businesses ?? []).map((b: BusinessResult) => ({
      actor_type: 'business',
      actor_id: b.id,
      name: b.name,
      avatar_url: b.logo_url,
      verified: b.verified,
    }));
    const list = [...personActors, ...bizActors];
    return list.filter(
      (c) => !(actor && c.actor_type === actor.actorType && c.actor_id === actor.actorId),
    );
  }, [people, businesses, actor]);

  const toggleSelect = useCallback((c: Candidate) => {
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
  }, []);

  const isSelected = useCallback(
    (c: Candidate) =>
      selected.some((s) => s.actor_type === c.actor_type && s.actor_id === c.actor_id),
    [selected],
  );

  const reset = useCallback(() => {
    setQuery('');
    setSelected([]);
    setTitle('');
    setBusy(false);
    setStartingWithPhoto(false);
    setGroupPhoto((cur) => {
      if (cur?.url) URL.revokeObjectURL?.(cur.url);
      return null;
    });
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const startDM = useCallback(async () => {
    if (!actor || selected.length !== 1 || busy) return;
    const target = selected[0];
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc('msg_start_direct', {
        p_as_actor_type: actor.actorType,
        p_as_actor_id: actor.actorId,
        p_target_actor_type: target.actor_type,
        p_target_actor_id: target.actor_id,
      });
      if (error) throw error;
      const id = data as unknown as string;
      handleClose();
      navigate(`/messages/${id}`);
    } catch (e) {
      console.error(e);
      // Brief 159 §2e — a block refuses the start outright.
      toast.error(
        (e as { message?: string } | null)?.message === 'blocked'
          ? t('messaging:refusal.blocked', { defaultValue: "You can't message this person" })
          : 'Could not start conversation',
      );
      setBusy(false);
    }
  }, [actor, selected, busy, navigate, handleClose, t]);

  /** The sheet's one group-creation path — footer selection and MS2 four-ball. */
  const runCreateGroup = useCallback(
    async (members: Candidate[]) => {
      if (!actor || members.length < 2 || busy) return;
      setBusy(true);
      let avatarUrl: string | undefined;
      if (groupPhoto) {
        setStartingWithPhoto(true);
        try {
          avatarUrl = await uploadGroupPhoto(groupPhoto.file);
        } catch (e) {
          console.error(e);
          toast.error(t('groupPhoto.failed', { defaultValue: "Couldn't change the photo. Check your connection and try again." }));
          setStartingWithPhoto(false);
          setBusy(false);
          return;
        }
      }
      try {
        const finalTitle =
          title.trim() ||
          members
            .map((s) => s.name.split(' ')[0])
            .slice(0, 4)
            .join(', ');
        const { data, error } = await supabase.rpc('msg_create_group', {
          p_as_actor_type: actor.actorType,
          p_as_actor_id: actor.actorId,
          p_title: finalTitle,
          p_members: members.map((s) => ({
            actor_type: s.actor_type,
            actor_id: s.actor_id,
          })) as unknown as Json,
          p_avatar_url: avatarUrl,
        });
        if (error) throw error;
        const id = data as unknown as string;
        handleClose();
        navigate(`/messages/${id}`);
      } catch (e) {
        console.error(e);
        toast.error('Could not create group');
        setStartingWithPhoto(false);
        setBusy(false);
      }
    },
    [actor, title, busy, navigate, handleClose, groupPhoto, t],
  );

  const createGroup = useCallback(() => {
    void runCreateGroup(selected);
  }, [runCreateGroup, selected]);

  /** MS2 §2 — "Start a group" with exactly the four-ball's members. */
  const startFourballGroup = useCallback(() => {
    const members: Candidate[] = (fourball.data ?? []).map((m) => ({
      actor_type: 'personal',
      actor_id: m.user_id,
      name: m.display_name,
      avatar_url: m.profile_photo_url,
    }));
    void runCreateGroup(members);
  }, [fourball.data, runCreateGroup]);

  const fourballMembers = useMemo(() => fourball.data ?? [], [fourball.data]);
  /** MS2 §2 — nothing with 0/1 people, while loading, on error, or searching. */
  const showFourball =
    query.trim().length === 0 &&
    !fourball.isLoading &&
    !fourball.isError &&
    fourballMembers.length >= 2;

  /** "Simon, Chris and Matt · Sundridge Park · West, 11 Oct" (MS2 §2). */
  const fourballLine = useMemo(() => {
    if (fourballMembers.length < 2) return null;
    const first = fourballMembers.map((m) => (m.display_name ?? '').split(' ')[0]);
    const names = `${first.slice(0, -1).join(', ')} and ${first[first.length - 1]}`;
    const course = shortCourseName(fourballMembers[0].course_name ?? '');
    const d = new Date(fourballMembers[0].play_date);
    const when = Number.isNaN(d.getTime())
      ? ''
      : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    return `${names} · ${course}, ${when}`;
  }, [fourballMembers]);

  /** §4 the footer states the selection, and names a group before it exists. */
  const footerLabel =
    selected.length === 0
      ? t('compose.chooseSomeone', { defaultValue: 'Choose someone' })
      : selected.length === 1
      ? t('compose.oneSelected', { defaultValue: '1 selected' })
      : selected.length === 2
      ? t('compose.nSelected', {
          count: selected.length,
          defaultValue: `${selected.length} selected`,
        })
      : t('compose.nSelectedGroup', {
          count: selected.length,
          defaultValue: `${selected.length} selected · group`,
        });

  const actionEnabled = selected.length >= 1 && !busy;

  /** One row shape for both the default set and the search results (§5.4). */
  const renderRow = (
    c: Candidate,
    context: string | null,
    opts: { disabled?: boolean; userId?: string } = {},
  ) => {
    const selectedRow = isSelected(c);
    const disabled = !!opts.disabled;
    return (
      <button
        key={`${c.actor_type}:${c.actor_id}`}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && toggleSelect(c)}
        className="active:opacity-80"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          width: '100%',
          padding: '10px 16px',
          // §3.2 the whole row lifts when selected.
          background: selectedRow ? RAISED : 'transparent',
          border: 'none',
          textAlign: 'left',
          opacity: disabled ? 0.45 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      >
        <SquircleAvatar
          src={c.avatar_url ?? undefined}
          userId={opts.userId}
          alt={c.name}
          size={44}
          hairlineRing
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            data-compose-name
            style={{
              fontSize: 16,
              lineHeight: '20px',
              fontWeight: 600,
              color: MSG.INK,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            <AccountName actorType={c.actor_type} actorId={c.actor_id} verified={c.verified}>{(() => {
              const m = splitFirstMatch(c.name, debounced);
              return m ? <>{m.before}<mark data-search-match style={{ background: 'transparent', color: MSG.AMBER }}>{m.match}</mark>{m.after}</> : c.name;
            })()}</AccountName>
          </div>
          {/* §3.1 no context, no line. */}
          {context && (
            <div
              style={{
                fontSize: 13,
                color: MSG.INK_3,
                marginTop: 2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {context}
            </div>
          )}
        </div>
        <div
          aria-hidden
          style={{
            flexShrink: 0,
            width: 24,
            height: 24,
            borderRadius: 999,
            border: selectedRow ? 'none' : '1.5px solid #3A3A42',
            background: selectedRow ? MSG.INK : 'transparent',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: MSG.BLACK,
          }}
        >
          {selectedRow && <Check size={14} strokeWidth={2.5} />}
        </div>
      </button>
    );
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      zIndexBase={1400}
    >
      <MsgSheetHeader title={t('action.newMessage', { defaultValue: 'New message' })} onClose={handleClose} />

      <div style={{ /* canon: sheet surface */ paddingBottom: 4 }}>
        {/* Selected chips */}
        {selected.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '0 16px 10px' }}>
            {selected.map((s) => (
              <button
                key={`${s.actor_type}:${s.actor_id}`}
                type="button"
                onClick={() => toggleSelect(s)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 10px 4px 4px',
                  background: '#26262D',
                  border: 'none',
                  borderRadius: 999,
                  color: MSG.INK,
                  fontSize: 13.5,
                  fontWeight: 600,
                }}
              >
                <SquircleAvatar src={s.avatar_url ?? undefined} alt={s.name} size={22} hairlineRing />
                <AccountName actorType={s.actor_type} actorId={s.actor_id} verified={s.verified}>{s.name.trim().split(/\s+/)[0] || s.name}</AccountName>
                <X size={13} color={MSG.INK_3} />
              </button>
            ))}
          </div>
        )}

        {/* Search field */}
        <div style={{ padding: '0 16px' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.people')}
            className="msg-composer-field"
            style={{
              width: '100%',
              height: 44,
              borderRadius: 13,
              background: RAISED,
              border: 'none',
              padding: '0 14px',
              color: MSG.INK,
              caretColor: MSG.INK,
              fontSize: 15.5,
              outline: 'none',
            }}
          />
        </div>

        {/* MS2 §2 — the last round's playing partners, under the search field. */}
        {showFourball && fourballLine && (
          <div
            data-testid="fourball-card"
            style={{ margin: '14px 16px 0', background: RAISED, borderRadius: 18, padding: 14 }}
          >
            <div style={{ display: 'flex' }}>
              {fourballMembers.map((m: FourballMember, i: number) => (
                <div
                  key={m.user_id}
                  style={{
                    marginLeft: i === 0 ? 0 : -8,
                    boxShadow: `0 0 0 2px ${RAISED}`,
                    borderRadius: '34%',
                    lineHeight: 0,
                  }}
                >
                  <SquircleAvatar
                    src={m.profile_photo_url ?? undefined}
                    userId={m.user_id}
                    alt={m.display_name}
                    size={36}
                    hairlineRing
                  />
                </div>
              ))}
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, color: MSG.INK, marginTop: 10 }}>
              {fourballMembers.length === 3
                ? t('compose.lastFourball', { defaultValue: 'Your last four-ball' })
                : t('compose.lastThreeball', { defaultValue: 'Your last three-ball' })}
            </div>
            <div style={{ fontSize: 13, color: MSG.INK_3, marginTop: 2 }}>{fourballLine}</div>
            <button
              type="button"
              disabled={busy}
              onClick={startFourballGroup}
              className="active:opacity-80"
              style={{
                marginTop: 12,
                height: 38,
                padding: '0 18px',
                borderRadius: 999,
                border: 'none',
                background: MSG.INK,
                color: MSG.BLACK,
                fontSize: 14.5,
                fontWeight: 700,
                opacity: busy ? 0.6 : 1,
              }}
            >
              {t('compose.startGroup', { defaultValue: 'Start a group' })}
            </button>
          </div>
        )}

        {/* Group title (only when 2+ selected) */}
        {selected.length >= 2 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px 0' }}>
            <button
              type="button"
              data-group-photo-tile
              aria-label={groupPhoto
                ? t('groupPhoto.change', { defaultValue: 'Change group photo' })
                : t('groupPhoto.add', { defaultValue: 'Add a group photo' })}
              onClick={() => groupPhotoInput.current?.click()}
              disabled={busy}
              className="active:opacity-60"
              style={{ position: 'relative', width: 44, height: 44, flex: 'none', borderRadius: 13, background: RAISED, border: 'none', padding: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: MSG.INK_2, cursor: 'pointer' }}
            >
              {groupPhoto
                ? <img src={groupPhoto.url} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                : <Camera size={18} strokeWidth={2} aria-hidden />}
            </button>
            <input
              ref={groupPhotoInput}
              type="file"
              accept="image/*"
              data-group-photo-input
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                e.target.value = '';
                if (!file) return;
                const url = typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : '';
                setGroupPhoto((cur) => {
                  if (cur?.url) URL.revokeObjectURL?.(cur.url);
                  return { file, url };
                });
              }}
            />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('group.namePlaceholder')}
              className="msg-composer-field"
              style={{
                flex: 1,
                minWidth: 0,
                width: '100%',
                height: 44,
                borderRadius: 13,
                background: RAISED,
                border: 'none',
                padding: '0 14px',
                color: MSG.INK,
                caretColor: MSG.INK,
                fontSize: 15.5,
                outline: 'none',
              }}
            />
          </div>
        )}

        {/* Results */}
        <div
          style={{
            maxHeight: '50dvh',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {debounced.trim().length === 0 ? (
            /* §5.1 DEFAULT — the played-with set, most shared rounds first. */
            playedWith.isLoading ? (
              <RowSkeleton />
            ) : playedWith.members.length === 0 ? (
              <div style={{ padding: '28px 16px', ...MT.PREVIEW, color: MSG.INK_3, textAlign: 'center' }}>
                {t('search.prompt')}
              </div>
            ) : (
              <>
                <div style={{ ...MT.EYEBROW, letterSpacing: '0.14em', color: MSG.INK, padding: '18px 16px 6px' }}>
                  {t('compose.playedWith', { defaultValue: 'Played with · Most shared rounds first' })}
                </div>
                {playedWith.members.map((m) =>
                  renderRow(
                    {
                      actor_type: 'personal',
                      actor_id: m.userId,
                      name: m.name,
                      avatar_url: m.avatarUrl,
                      verified: m.verified,
                    },
                    contextFor(m.userId),
                    { userId: m.userId },
                  ),
                )}
              </>
            )
          ) : isLoading ? (
            <RowSkeleton />
          ) : candidates.length === 0 ? (
            /* §5.5 NO RESULTS — one line, one suggestion, no illustration. */
            <div style={{ padding: '28px 16px' }}>
              <div style={{ ...MT.NAME, fontWeight: 700, color: MSG.INK }}>
                {t('search.noResults')}
              </div>
              <div style={{ ...MT.PREVIEW, color: MSG.INK_3, marginTop: 6 }}>
                {t('search.noResultsHint', {
                  defaultValue: 'Try a full name or a username.',
                })}
              </div>
            </div>
          ) : (
            /* §5.4 SEARCHING — the same row shape and the same context line. */
            candidates.map((c) => {
              const permission = actor
                ? canActorMessage({ actorType: actor.actorType }, { actorType: c.actor_type })
                : { allowed: false as const, reason: 'Not signed in' };
              const disabled = !permission.allowed;
              const context = disabled
                ? (permission as { allowed: false; reason: string }).reason
                : c.actor_type === 'business'
                ? t('context.business')
                : contextFor(c.actor_id);
              return renderRow(c, context, {
                disabled,
                userId: c.actor_type === 'personal' ? c.actor_id : undefined,
              });
            })
          )}
        </div>

        {/* §4 the footer states the selection; the action is WHITE when enabled */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 16px 0',
            borderTop: `0.5px solid ${MSG.RULE}`,
          }}
        >
          <div style={{ fontSize: 12.5, color: MSG.INK_3, flex: 1, minWidth: 0 }}>{footerLabel}</div>
          <button
            type="button"
            disabled={!actionEnabled}
            onClick={selected.length >= 2 ? createGroup : startDM}
            className="active:opacity-80"
            style={{
              flexShrink: 0,
              background: actionEnabled || startingWithPhoto ? MSG.INK : '#26262D',
              color: actionEnabled || startingWithPhoto ? MSG.BLACK : MSG.INK_3,
              border: 'none',
              fontSize: 14.5,
              fontWeight: 700,
              height: 38,
              padding: '0 18px',
              borderRadius: 999,
            }}
          >
            {startingWithPhoto ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span data-group-photo-spinner aria-hidden className="animate-spin" style={{ width: 18, height: 18, borderRadius: '50%', border: '2.4px solid rgba(10,10,12,0.25)', borderTopColor: MSG.BLACK, boxSizing: 'border-box', display: 'inline-block' }} />
                {t('groupPhoto.starting', { defaultValue: 'Starting' })}
              </span>
            ) : selected.length >= 2 ? t('action.createGroup', { defaultValue: 'Create group' }) : t('action.message', { defaultValue: 'Message' })}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default NewConversationSheet;
