import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatAgo } from '../lib/formatAgo';
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, ShieldOff, X } from 'lucide-react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { Input } from '@/components/ui/input';
import { toast } from '@/lib/toast';
import { adminTheme as t } from '../theme';
import SectionTabs from './SectionTabs';
import StatusPill from './StatusPill';
import EmptyState from './EmptyState';
import DetailDrawer from './DetailDrawer';
import ConfirmDialog from './ConfirmDialog';
import { useVerifications, useProofConflict, type VerificationRow } from '../hooks/useVerifications';
import {
  REVIEW_REASON_OPTIONS, reasonRequiresNote, reviewReasonLabel,
  type ReviewReason,
} from '@/components/business/verification/reviewReasons';
import {
  GOLFER_REASON_OPTIONS, golferReasonLabel,
  REVOCATION_REASON_OPTIONS, revocationReasonLabel,
} from '@/components/business/verification/revocationReasons';
import { confirmedSignals } from '@/components/business/verification/evidenceLine';
import { BarVerdict, RawMetadataDisclosure, SignalsPanel, resolveSignals } from './VerificationSignals';
import { ProRequestFacts } from './ProRequestFacts';
import { AdminProWorldRanking } from './AdminProWorldRanking';
import { isProKind, proKindLabel, proDeclineReasonLabel, PRO_DECLINE_REASON_OPTIONS } from '@/features/pro-verification/proRules';

/**
 * Extracted from UsersPage during the Members rebuild (D4). Behaviour and
 * markup are preserved verbatim so InboxPage / VerificationsPage can keep
 * using this without regression.
 */


/* PROOF_LABELS retired in Phase 4: the drawer names signals, not proof methods.
   PROOF_NOUNS survives because the duplicate warning still names the evidence. */
const PROOF_NOUNS: Record<string, string> = {
  official_website: 'website',
  business_email: 'email address',
  registered_business: 'company registration',
  creator_business: 'contact',
  golf_course: 'golf course website',
};

/* BRIEF_PRO_OWGR_AT_APPROVAL — a tour pro who is not linked to a covered
   tour needs his OWGR page at approval, or his profile shows no results.
   The pattern matches AdminProWorldRanking's accepted link shape. */
const OWGR_PROFILE = /^https:\/\/(www\.)?owgr\.com\/playerprofile\/[a-z0-9-]+-\d+\/?$/i;

type EntityFilter = 'business' | 'golfer' | 'pro' | 'course_claim' | 'wagr';

export function VerificationsTab({
  data, loading, review,
}: {
  data: VerificationRow[];
  loading: boolean;
  review: ReturnType<typeof useVerifications>['reviewMutation'];
}) {
  const [params, setParams] = useSearchParams();
  const entityFromUrl = (params.get('entity') as EntityFilter | null) ?? null;

  /* BRIEF 1 §8 — Users keeps notable requests only; Pros counts pending
     tour_pro / teaching_pro requests. */
  const pendingByEntity = useMemo(() => ({
    business: data.filter(r => r.type === 'business' && r.status === 'pending').length,
    course_claim: data.filter(r => r.type === 'course_claim' && r.status === 'pending').length,
    golfer: data.filter(r => r.type === 'golfer' && !isProKind(r.kind) && r.status === 'pending').length,
    wagr: data.filter(r => r.type === 'wagr' && r.status === 'pending').length,
    pro: data.filter(r => r.type === 'golfer' && isProKind(r.kind) && r.status === 'pending').length,
  }), [data]);

  const defaultEntity: EntityFilter =
    entityFromUrl ??
    (pendingByEntity.business > 0 ? 'business'
      : pendingByEntity.course_claim > 0 ? 'course_claim'
      : pendingByEntity.golfer > 0 ? 'golfer'
      : pendingByEntity.pro > 0 ? 'pro'
      : pendingByEntity.wagr > 0 ? 'wagr'
      : 'business');

  const [entityFilter, setEntityFilterState] = useState<EntityFilter>(defaultEntity);
  const setEntityFilter = (id: EntityFilter) => {
    setEntityFilterState(id);
    const next = new URLSearchParams(params);
    next.set('entity', id);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (entityFromUrl && entityFromUrl !== entityFilter) {
      setEntityFilterState(entityFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityFromUrl]);

  const [statusFilter, setStatusFilter] = useState<'pending' | 'needs_info' | 'approved' | 'rejected' | 'all'>('pending');
  const [active, setActive] = useState<VerificationRow | null>(null);
  const [note, setNote] = useState('');
  const [decision, setDecision] = useState<'approved' | 'rejected' | 'needs_more_info' | null>(null);
  // PHASE 4 §3 — the reason is part of the decision, so it lives beside it.
  const [reviewReason, setReviewReason] = useState<ReviewReason | null>(null);
  const [bizDetail, setBizDetail] = useState<{ name?: string; category?: string; location?: string; website?: string; email?: string; is_verified?: boolean; is_system_account?: boolean; verification_recheck_state?: string | null; verification_recheck_reason?: string | null; verification_recheck_due_at?: string | null } | null>(null);
  const [confirmApprove, setConfirmApprove] = useState(false);
  /* BRIEF 1 §8 — the sr_players match the reviewer settled on; "Verify as
     pro" sends it through to decide_golfer_verification. */
  const [proPlayerId, setProPlayerId] = useState<string | null>(null);
  /* BRIEF_PRO_OWGR_AT_APPROVAL — the OWGR page for an unlinked tour pro, and
     the one explicit way past an empty link. */
  const [owgrUrl, setOwgrUrl] = useState('');
  const [noOwgr, setNoOwgr] = useState(false);
  // PHASE 5B §1.3 — revocation: a structured reason, then a confirmation that
  // NAMES the business. The bypass is offered for system accounts only.
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [revokeReason, setRevokeReason] = useState<string | null>(null);
  const [revokeNote, setRevokeNote] = useState('');
  const [revokeBypass, setRevokeBypass] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const { revokeMutation } = useVerifications();
  const { data: proofConflict } = useProofConflict(active);

  useEffect(() => {
    let cancelled = false;
    setBizDetail(null);
    if (active?.type === 'business' && active.businessId) {
      import('@/integrations/supabase/client').then(({ supabase }) =>
        supabase.from('business_accounts')
          .select('name, category, location, website, email, is_verified, is_system_account, verification_recheck_state, verification_recheck_reason, verification_recheck_due_at')
          .eq('id', active.businessId!)
          .maybeSingle()
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .then(({ data }) => { if (!cancelled && data) setBizDetail(data as any); })
      );
    }
    return () => { cancelled = true; };
  }, [active?.id, active?.businessId, active?.type]);

  const entityFiltered = useMemo(
    () => data.filter(r =>
      entityFilter === 'pro'
        ? r.type === 'golfer' && isProKind(r.kind)
        : entityFilter === 'golfer'
          ? r.type === 'golfer' && !isProKind(r.kind)
          : r.type === entityFilter),
    [data, entityFilter],
  );

  const rows = useMemo(() => {
    if (statusFilter === 'all') return entityFiltered;
    if (statusFilter === 'needs_info') return entityFiltered.filter(r => r.status === 'needs_more_info');
    if (statusFilter === 'approved') return entityFiltered.filter(r => r.status === 'approved' || r.status === 'accepted' || r.status === 'verified');
    if (statusFilter === 'rejected') return entityFiltered.filter(r => r.status === 'rejected' || r.status === 'declined');
    return entityFiltered.filter(r => r.status === 'pending');
  }, [entityFiltered, statusFilter]);

  const close = () => {
    setActive(null); setNote(''); setDecision(null); setReviewReason(null); setBizDetail(null); setConfirmApprove(false);
    setRevokeOpen(false); setRevokeReason(null); setRevokeNote(''); setRevokeBypass(false); setConfirmRevoke(false);
    setProPlayerId(null); setOwgrUrl(''); setNoOwgr(false);
  };

  /* Reset (and pre-fill from an OWGR proLink) whenever the drawer switches rows. */
  useEffect(() => {
    setOwgrUrl(active?.proLink && OWGR_PROFILE.test(active.proLink) ? active.proLink : '');
    setNoOwgr(false);
  }, [active?.id, active?.proLink]);

  /* After a verify with a valid link: store the OWGR page, then sync. A
     failure never undoes the verification — the World ranking card remains
     the way to add it later. */
  const attachOwgr = async (userId: string, url: string) => {
    try {
      const set = await supabase.rpc('admin_set_pro_owgr', { p_user_id: userId, p_owgr_url: url });
      if (set.error) throw set.error;
      if (set.data && typeof set.data === 'object' && !Array.isArray(set.data) && (set.data as { error?: unknown }).error) {
        throw new Error(String((set.data as { error: unknown }).error));
      }
      const sync = await supabase.functions.invoke('sync-pro-world-rankings', { body: { user_id: userId } });
      if (sync.error) throw sync.error;
      if (sync.data?.error) throw new Error(String(sync.data.error));
    } catch (e) {
      toast.error(`Verified, but his OWGR page couldn't be added: ${e instanceof Error ? e.message : String(e)}. Add it from his World ranking card.`);
    }
  };

  const canRevoke = active?.type === 'business' && !!active.businessId && bizDetail?.is_verified === true;

  const doRevoke = () => {
    if (!active?.businessId || !revokeReason) return;
    revokeMutation.mutate(
      { businessId: active.businessId, reason: revokeReason, adminNote: revokeNote || null, bypassCooldown: revokeBypass },
      { onSuccess: close },
    );
  };

  const doApprove = () => {
    if (!active) return;
    review.mutate(
      { id: active.id, type: active.type, decision: 'approved', adminNote: note },
      { onSuccess: close },
    );
  };

  const runReview = (d: 'approved' | 'rejected' | 'needs_more_info') => {
    if (!active) return;
    /* BRIEF_PRO_OWGR_AT_APPROVAL — only an unlinked tour pro approved with a
       valid link carries the OWGR follow-up. */
    const owgr =
      d === 'approved' && active.type === 'golfer' && active.kind === 'tour_pro' && !proPlayerId
        ? owgrUrl.trim()
        : '';
    const requestedBy = active.requestedBy;
    review.mutate(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { id: active.id, type: active.type, decision: d as any, adminNote: note, reviewReason, playerId: proPlayerId },
      {
        onSuccess: () => {
          if (owgr && requestedBy) void attachOwgr(requestedBy, owgr);
          close();
        },
      },
    );
  };

  const submit = (d: 'approved' | 'rejected' | 'needs_more_info') => {
    if (!active) return;
    if (active.type !== 'wagr' && (d === 'rejected' || d === 'needs_more_info')) {
      // §3.2 — a refusal now needs a REASON. Free text is required only when the
      // list cannot carry it ('other'); otherwise the reason names the cause.
      if (!reviewReason) { setDecision(d); return; }
      if (reasonRequiresNote(reviewReason) && note.trim().length < 3) { setDecision(d); return; }
    }
    if (active.type === 'golfer' && d === 'needs_more_info') return;
    if (d === 'approved' && proofConflict) {
      setConfirmApprove(true);
      return;
    }
    /* BRIEF_PRO_OWGR_AT_APPROVAL — an unlinked tour pro: a valid link verifies,
       an invalid one only shows its inline warning, and an empty one needs the
       explicit "he has no OWGR page" confirmation. */
    if (d === 'approved' && active.type === 'golfer' && active.kind === 'tour_pro' && !proPlayerId) {
      const url = owgrUrl.trim();
      if (url && !OWGR_PROFILE.test(url)) return;
      if (!url) { setNoOwgr(true); return; }
    }
    runReview(d);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SectionTabs
        tabs={[
          { id: 'business',     label: 'Businesses', count: pendingByEntity.business || undefined },
          { id: 'golfer',       label: 'Users',      count: pendingByEntity.golfer || undefined },
          { id: 'pro',          label: 'Pros',       count: pendingByEntity.pro || undefined },
          { id: 'wagr',         label: 'WAGR',       count: pendingByEntity.wagr || undefined },
          { id: 'course_claim', label: 'Courses',    count: pendingByEntity.course_claim || undefined },
        ]}
        activeId={entityFilter}
        onChange={(id) => setEntityFilter(id as EntityFilter)}
      />

      <SectionTabs
        tabs={[
          { id: 'pending',   label: 'Pending',    count: entityFiltered.filter(r => r.status === 'pending').length },
          { id: 'needs_info', label: 'Needs info', count: entityFiltered.filter(r => r.status === 'needs_more_info').length },
          { id: 'approved',  label: 'Approved' },
          { id: 'rejected',  label: 'Rejected' },
          { id: 'all',       label: 'All',        count: entityFiltered.length },
        ]}
        activeId={statusFilter}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onChange={(id) => setStatusFilter(id as any)}
      />

      {loading ? <SkeletonRows /> : rows.length === 0 ? (
        <EmptyState title="No verification requests" subtitle="You're all caught up." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {rows.map(r => (
            <VerificationCard key={r.id} row={r} disabled={review.isPending} onOpen={() => setActive(r)} onQuick={(d) => {
              if (review.isPending) return;
              setActive(r);
              /* BRIEF 1 §8 — a pro approval needs the tour-player choice, so
                 the quick action opens the card rather than deciding inline. */
              if (r.type === 'golfer' && isProKind(r.kind)) return;
              if (d === 'approved' && r.type === 'business') {
                review.mutate({ id: r.id, type: r.type, decision: 'approved', adminNote: '' }, { onSuccess: close });
              } else {
                setDecision(d);
              }
            }} />
          ))}
        </div>
      )}

      <DetailDrawer
        open={!!active}
        onClose={close}
        title={active ? (
          active.type === 'course_claim'
            ? (active.claimCourseName ?? active.claimBusinessName ?? 'Course claim')
            : (bizDetail?.name ?? active.displayName ?? active.username ?? 'Verification request')
        ) : ''}
        subtitle={active ? (
          active.type === 'course_claim'
            ? `Course claim - requested by ${active.displayName ?? active.username ?? '-'} - ${formatAgo(active.createdAt, { suffix: true, empty: '-' })}`
            : `${active.type === 'business' ? 'Business' : active.type === 'wagr' ? 'WAGR' : 'Golfer'} - ${formatAgo(active.createdAt, { suffix: true, empty: '-' })}`
        ) : undefined}
        footer={active && canRevoke ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
            {revokeOpen && (
              <RevokePanel
                reason={revokeReason}
                setReason={setRevokeReason}
                note={revokeNote}
                setNote={setRevokeNote}
                bypass={revokeBypass}
                setBypass={setRevokeBypass}
                allowBypass={bizDetail?.is_system_account === true}
              />
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              {revokeOpen && (
                <DrawerBtn disabled={revokeMutation.isPending} onClick={() => { setRevokeOpen(false); setRevokeReason(null); setRevokeNote(''); }}>Cancel</DrawerBtn>
              )}
              <DrawerBtn
                icon={<ShieldOff size={14} />}
                tone="danger"
                disabled={revokeMutation.isPending || (revokeOpen && (!revokeReason || (revokeReason === 'other' && revokeNote.trim().length < 3)))}
                onClick={() => (revokeOpen ? setConfirmRevoke(true) : setRevokeOpen(true))}
              >
                {revokeOpen ? 'Revoke verification' : 'Revoke'}
              </DrawerBtn>
            </div>
          </div>
        ) : active && active.status === 'pending' ? (
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <DrawerBtn icon={<X size={14} />} tone="danger" disabled={review.isPending} onClick={() => submit('rejected')}>{active.type === 'golfer' && isProKind(active.kind) ? 'Decline' : 'Reject'}</DrawerBtn>
            {(active.type === 'business' || active.type === 'course_claim') && (
              <DrawerBtn icon={<Mail size={14} />} tone="warn" disabled={review.isPending} onClick={() => submit('needs_more_info')}>Needs info</DrawerBtn>
            )}
            <DrawerBtn icon={<CheckCircle2 size={14} />} disabled={review.isPending} onClick={() => submit('approved')}>{active.type === 'golfer' && isProKind(active.kind) ? 'Verify as pro' : 'Approve'}</DrawerBtn>
          </div>
        ) : undefined}
      >
        {active && (
          <VerificationDetailBody
            row={active}
            note={note}
            setNote={setNote}
            decision={decision}
            reviewReason={reviewReason}
            setReviewReason={setReviewReason}
            onPlayerChange={setProPlayerId}
            owgrUrl={owgrUrl}
            setOwgrUrl={setOwgrUrl}
            proPlayerId={proPlayerId}
          />
        )}
      </DetailDrawer>

      {/* BRIEF_PRO_OWGR_AT_APPROVAL — the one explicit way past an empty OWGR
          link. It does not verify on its own; cancel returns to the input. */}
      <ConfirmDialog
        open={noOwgr}
        onClose={() => {
          setNoOwgr(false);
          document.getElementById('owgr-profile-link')?.focus();
        }}
        onConfirm={() => {
          setNoOwgr(false);
          runReview('approved');
        }}
        title="No OWGR page?"
        description={`${active?.displayName ?? active?.username ?? 'He'} isn't on a tour we cover. Without an OWGR page his profile will show no results. Only continue if he genuinely has no OWGR page.`}
        confirmLabel="He has no OWGR page — verify"
        cancelLabel="Add OWGR page"
        tone="danger"
        busy={review.isPending}
      />

      <ConfirmDialog
        open={confirmApprove}
        onClose={() => setConfirmApprove(false)}
        onConfirm={() => { setConfirmApprove(false); doApprove(); }}
        title="Approve duplicate proof?"
        description={
          proofConflict && active?.proofMethod
            ? `This ${PROOF_NOUNS[active.proofMethod] ?? 'proof'} is already verified for ${proofConflict.businessName}. Approving will verify a second business with the same proof.`
            : 'This proof is already verified for another business. Approve anyway?'
        }
        confirmLabel="Approve anyway"
        cancelLabel="Cancel"
        tone="danger"
        busy={review.isPending}
      />

      {/* §1.3 — the confirmation NAMES the business, and states the consequence. */}
      <ConfirmDialog
        open={confirmRevoke}
        onClose={() => setConfirmRevoke(false)}
        onConfirm={() => { setConfirmRevoke(false); doRevoke(); }}
        title={`Revoke verification for ${bizDetail?.name ?? active?.displayName ?? 'this business'}?`}
        description={`The badge is removed immediately and ${bizDetail?.name ?? 'the business'} is notified. Reason: ${revocationReasonLabel(revokeReason) ?? '-'}.${revokeBypass ? ' The 7-day cooldown is bypassed.' : bizDetail?.is_system_account ? '' : ' A 7-day cooldown applies before they can reapply.'}`}
        confirmLabel="Revoke"
        cancelLabel="Cancel"
        tone="danger"
        busy={revokeMutation.isPending}
      />
    </div>
  );
}

/* Default export mirrors the named one for import-style flexibility. */
export default VerificationsTab;

/* ─────────────────────── Shared detail body ─────────────────────── */

/**
 * Renders the full evidence set + admin-note textarea for a verification
 * request. Single source of truth consumed by both VerificationsTab (this
 * file) and VerificationInboxSheet in InboxPage.tsx. Loads business detail
 * and duplicate-proof conflict internally; callers wire their own footer
 * decisions and reviewMutation.
 */
export function VerificationDetailBody({
  row, note, setNote, decision, reviewReason, setReviewReason, onPlayerChange,
  owgrUrl, setOwgrUrl, proPlayerId,
}: {
  row: VerificationRow;
  note: string;
  setNote: (v: string) => void;
  decision: 'approved' | 'rejected' | 'needs_more_info' | null;
  /** PHASE 4 §3 — optional so callers that have not adopted reasons still compile. */
  reviewReason?: ReviewReason | null;
  setReviewReason?: (v: ReviewReason | null) => void;
  /** BRIEF 1 §8 — pro rows report the chosen sr_players match. */
  onPlayerChange?: (playerId: string | null) => void;
  /** BRIEF_PRO_OWGR_AT_APPROVAL — optional so the inbox sheet (which does not
      gate approvals on OWGR) keeps compiling and rendering unchanged. */
  owgrUrl?: string;
  setOwgrUrl?: (v: string) => void;
  proPlayerId?: string | null;
}) {
  const [bizDetail, setBizDetail] = useState<{ name?: string; category?: string; location?: string; website?: string; email?: string; is_verified?: boolean; is_system_account?: boolean; verification_recheck_state?: string | null; verification_recheck_reason?: string | null; verification_recheck_due_at?: string | null } | null>(null);
  const { data: proofConflict } = useProofConflict(row);

  useEffect(() => {
    let cancelled = false;
    setBizDetail(null);
    if (row.type === 'business' && row.businessId) {
      import('@/integrations/supabase/client').then(({ supabase }) =>
        supabase.from('business_accounts')
          .select('name, category, location, website, email, is_verified, is_system_account, verification_recheck_state, verification_recheck_reason, verification_recheck_due_at')
          .eq('id', row.businessId!)
          .maybeSingle()
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .then(({ data }) => { if (!cancelled && data) setBizDetail(data as any); })
      );
    }
    return () => { cancelled = true; };
  }, [row.id, row.businessId, row.type]);

  const wagrLookup = useQuery({
    queryKey: ['admin-wagr-lookup', row.id, row.wagrSlug],
    enabled: row.type === 'wagr' && !!row.wagrSlug,
    staleTime: 0,
    queryFn: async () => {
      const result = await supabase.functions.invoke('wagr-link', { body: { action: 'lookup', input: row.wagrSlug } });
      if (result.error) throw result.error;
      return result.data as { rank: number | null; isPro: boolean };
    },
  });
  const resolved = useMemo(() => resolveSignals(row), [row]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <StatusPill tone={
          row.type === 'business' ? 'warn' :
          row.type === 'course_claim' ? 'warn' : 'neutral'
        }>
          {row.type === 'business' ? 'Business' :
            row.type === 'course_claim' ? 'Course claim' :
            row.type === 'wagr' ? 'WAGR' : isProKind(row.kind) ? proKindLabel(row.kind) : 'Golfer'}
        </StatusPill>
        <StatusPill tone={
          row.status === 'pending' ? 'warn' :
          row.status === 'needs_more_info' ? 'warn' :
          row.status === 'approved' || row.status === 'accepted' ? 'ok' :
          row.status === 'rejected' || row.status === 'declined' ? 'danger' : 'neutral'
        }>
          {row.status}
        </StatusPill>
      </div>

      {row.type === 'wagr' && (
        <div>
          <Field label="WAGR name" value={row.wagrName ?? '—'} />
          <Field label="Country" value={row.wagrCountry ?? '—'} />
          {wagrLookup.isLoading ? <p role="status">Checking WAGR…</p> : wagrLookup.isError ? <p role="alert">Could not check the current WAGR profile.</p> : wagrLookup.data ? <>
            <Field label="Current rank" value={String(wagrLookup.data.rank ?? '—')} />
            <Field label="Professional" value={wagrLookup.data.isPro ? 'Yes' : 'No'} />
          </> : null}
          <a href={`https://www.wagr.com/playerprofile/${row.wagrSlug}`} target="_blank" rel="noreferrer">Open on WAGR</a>
        </div>
      )}

      {row.type === 'course_claim' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {row.businessAlreadyVerified && (
            <div style={{
              background: 'rgba(245, 158, 11, 0.10)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              color: t.warnText,
              padding: '8px 10px',
              borderRadius: 8,
              fontSize: 12,
              lineHeight: 1.4,
            }}>
              Note: this business is already verified. Course claims grant club linkage,
              which the verified tick alone does not - review the claim on its own merits.
            </div>
          )}
          {row.claimBusinessName && <Field label="Business" value={row.claimBusinessName} />}
          {row.claimCourseName && <Field label="Course / Club" value={row.claimCourseName} />}
          {row.claimProofNote && <Field label="Proof note" value={row.claimProofNote} />}
        </div>
      )}

      {row.type === 'business' && bizDetail && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {bizDetail.category && <Field label="Category" value={bizDetail.category} />}
          {bizDetail.location && <Field label="Location" value={bizDetail.location} />}
          {bizDetail.website && (
            <Field label="Website">
              <a href={bizDetail.website} target="_blank" rel="noreferrer" style={{ color: t.brandText, fontSize: 13, wordBreak: 'break-all' }}>
                {bizDetail.website}
              </a>
            </Field>
          )}
          {bizDetail.email && <Field label="Business email" value={bizDetail.email} />}
        </div>
      )}

      {/* PHASE 4 §2.3 — the CONFLICT comes before the evidence. A reviewer must
          not form a view and then discover the proof belongs to someone else. */}
      {proofConflict && row.type === 'business' && (
        <div role="alert" style={{
          background: t.dangerSoft,
          border: `1px solid ${t.danger}`,
          borderRadius: t.radius.md,
          padding: 12,
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
        }}>
          <span style={{ fontSize: 16, lineHeight: 1 }} aria-hidden>!</span>
          <div style={{ fontSize: 13, color: t.dangerText, lineHeight: 1.45 }}>
            <strong style={{ fontWeight: 700 }}>Already verified elsewhere</strong> - this{' '}
            {PROOF_NOUNS[row.proofMethod ?? ''] ?? 'evidence'} is verified for{' '}
            <strong style={{ fontWeight: 700 }}>{proofConflict.businessName}</strong>
            {proofConflict.approvedAt ? ` (${formatAgo(proofConflict.approvedAt, { suffix: true, empty: '-' })})` : ''}.
            Approving verifies a second business on the same evidence.
          </div>
        </div>
      )}

      {/* PHASE 4 §1 — SIGNALS, not a proof field. The verdict states itself first. */}
      {row.type === 'business' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <BarVerdict claimed={resolved.claimed} barMet={resolved.barMet} />
          {resolved.legacy && (
            <div style={{ fontSize: 12, color: t.inkMuted, lineHeight: 1.4 }}>
              Submitted before the signal model - signals below are inferred from the
              original proof fields. The raw submission is under the disclosure.
            </div>
          )}
          <SignalsPanel
            signals={resolved.signals}
            renderDocument={(path) => <SupportingDocLink path={path} />}
          />
          <RawMetadataDisclosure row={row} />
        </div>
      )}

      {row.type === 'business' && row.contactEmail && (
        <Field label="Applicant contact email" value={row.contactEmail} />
      )}
      {row.type === 'business' && row.contactRole && (
        <Field label="Applicant role" value={row.contactRole} />
      )}

      {/* BRIEF 1 §8 — the pro card: everything they gave, the tour-player
          suggestion for covered tours, and the per-kind checklist. */}
      {row.type === 'golfer' && isProKind(row.kind) && (
        <ProRequestFacts row={row} onPlayerChange={onPlayerChange} />
      )}
      {/* BRIEF_PRO_OWGR_AT_APPROVAL — only an actionable tour_pro with no tour
          player chosen; hidden the moment a player is chosen. */}
      {row.type === 'golfer' && row.kind === 'tour_pro' && row.status === 'pending' && setOwgrUrl && proPlayerId == null && (
        <Field label="OWGR profile">
          <Input
            id="owgr-profile-link"
            aria-label="OWGR profile link"
            type="url"
            placeholder="https://www.owgr.com/playerprofile/…"
            value={owgrUrl ?? ''}
            onChange={e => setOwgrUrl(e.target.value)}
            style={{ minWidth: 0, flex: '1 1 180px', color: t.ink }}
          />
          <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 6, lineHeight: 1.4 }}>
            Not on a tour we cover. Add his OWGR page so his world ranking and events show on his profile.
          </div>
          {(owgrUrl ?? '').trim() && !OWGR_PROFILE.test((owgrUrl ?? '').trim()) && (
            <div role="alert" style={{ fontSize: 12, color: t.warn, marginTop: 6 }}>
              That isn't an OWGR player page.
            </div>
          )}
        </Field>
      )}
      {row.type === 'golfer' && row.kind === 'tour_pro' && (row.status === 'approved' || row.status === 'accepted') && row.requestedBy && <AdminProWorldRanking userId={row.requestedBy} />}

      {row.note && <Field label="Request note" value={row.note} />}
      {row.evidenceUrl && (
        <Field label="Evidence">
          <a href={row.evidenceUrl} target="_blank" rel="noreferrer" style={{ color: t.brandText, fontSize: 13 }}>
            {row.evidenceUrl}
          </a>
        </Field>
      )}
      {row.inviteReason && <Field label="Reason" value={row.inviteReason} />}

      {/* PHASE 4 §4 — a decision is a RECORD: who, when, on what grounds. */}
      {row.status !== 'pending' && (
        <div style={{
          background: t.canvas, border: `1px solid ${t.line}`,
          borderRadius: t.radius.md, padding: 10,
          display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          <div style={{ fontSize: 11, color: t.inkFaint, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Decision
          </div>
          <div style={{ fontSize: 13, color: t.ink, lineHeight: 1.45 }}>
            {row.status} {row.reviewerName ? `by ${row.reviewerName}` : row.reviewedBy ? `by ${row.reviewedBy.slice(0, 8)}` : ''}
            {row.reviewedAt ? ` - ${formatAgo(row.reviewedAt, { suffix: true, empty: '-' })}` : ''}
          </div>
          {(row.type === 'golfer' ? (isProKind(row.kind) ? proDeclineReasonLabel(row.reviewReason) : golferReasonLabel(row.reviewReason)) : reviewReasonLabel(row.reviewReason)) && (
            <div style={{ fontSize: 13, color: t.ink }}>
              <span style={{ color: t.inkMuted }}>Reason:</span>{' '}
              {row.type === 'golfer' ? (isProKind(row.kind) ? proDeclineReasonLabel(row.reviewReason) : golferReasonLabel(row.reviewReason)) : reviewReasonLabel(row.reviewReason)}
            </div>
          )}
          {row.adminNote && (
            <div style={{ fontSize: 13, color: t.ink, lineHeight: 1.45 }}>
              <span style={{ color: t.inkMuted }}>Note:</span> {row.adminNote}
            </div>
          )}
          {(row.requiredApprovals ?? 1) > 1 && (
            <div style={{ fontSize: 12, color: t.inkMuted }}>
              Approvals {row.approvalCount ?? 0}/{row.requiredApprovals}
            </div>
          )}
        </div>
      )}
      {/* PHASE 5B §5.5 — an invited golfer has nothing to supply, so the console
          says so instead of offering a button that throws. */}
      {row.type === 'golfer' && !isProKind(row.kind) && row.status === 'pending' && (
        <div style={{ fontSize: 12, color: t.inkMuted, lineHeight: 1.45 }}>
          Invite-only: a golfer is recognised, not assessed on evidence they submit.
          There is no “needs info” here — approve the invitation or decline it with a reason.
        </div>
      )}

      {/* PHASE 5B §2 / §3 — what the profile will state, and the re-check state. */}
      {row.type === 'business' && (row.status === 'approved' || bizDetail?.is_verified) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Field
            label="States on the profile"
            value={
              confirmedSignals(row.proofMetadata).length
                ? `Verified · ${confirmedSignals(row.proofMetadata).map(k => k === 'domain' ? 'domain confirmed' : k === 'document' ? 'business registered' : 'listing matched').join(', ')}`
                : 'Badge only — this approval predates the signal model, so nothing is claimed.'
            }
          />
          {bizDetail?.verification_recheck_state && (
            <Field
              label="Annual re-check"
              value={`${bizDetail.verification_recheck_state}${bizDetail.verification_recheck_reason ? ` — ${bizDetail.verification_recheck_reason}` : ''}`}
            />
          )}
        </div>
      )}

      {row.status === 'pending' && row.adminNote && <Field label="Previous admin note" value={row.adminNote} />}
      {row.status === 'pending' && (row.requiredApprovals ?? 1) > 1 && (
        <div style={{ fontSize: 12, color: t.inkMuted }}>
          Two-reviewer sign-off: {row.approvalCount ?? 0}/{row.requiredApprovals} recorded.
          A second, different reviewer must approve to complete it.
        </div>
      )}

      {/* PHASE 4 §3.2 — the reason is chosen from the published criteria, so the
          applicant gets a cause and a remedy rather than a mood. */}
      {row.type !== 'wagr' && row.status === 'pending' && setReviewReason && (decision === 'rejected' || decision === 'needs_more_info') && (
        <div>
          <label style={{ fontSize: 11, color: t.inkFaint, fontWeight: 600, textTransform: 'uppercase' }}>
            Reason <span style={{ color: t.danger }}>(required)</span>
          </label>
          <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {(row.type === 'golfer' ? (isProKind(row.kind) ? PRO_DECLINE_REASON_OPTIONS : GOLFER_REASON_OPTIONS) : REVIEW_REASON_OPTIONS).map(opt => {
              const on = reviewReason === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setReviewReason(on ? null : (opt.value as ReviewReason))}
                  style={{
                    textAlign: 'left', padding: '8px 10px',
                    borderRadius: t.radius.md,
                    border: `1px solid ${on ? t.brandText : t.line}`,
                    background: on ? t.warnSoft : t.surface,
                    cursor: 'pointer',
                  }}
                  aria-pressed={on}
                >
                  <div style={{ fontSize: 13, fontWeight: 600, color: t.ink }}>{opt.label}</div>
                  <div style={{ fontSize: 12, color: t.inkMuted, lineHeight: 1.35 }}>{opt.hint}</div>
                </button>
              );
            })}
          </div>
          {!reviewReason && (
            <div style={{ fontSize: 12, color: t.dangerText, marginTop: 6 }}>
              Choose the reason this request does not pass.
            </div>
          )}
        </div>
      )}

      {row.status === 'pending' && (
        <div>
          <label style={{ fontSize: 11, color: t.inkFaint, fontWeight: 600, textTransform: 'uppercase' }}>
            Admin note {reviewReason && reasonRequiresNote(reviewReason) && <span style={{ color: t.danger }}>(required, min 3 chars)</span>}
          </label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Adds detail to the reason. Required only for 'Other'."
            rows={3}
            style={{
              marginTop: 6, width: '100%',
              padding: 10, borderRadius: t.radius.md,
              border: `1px solid ${reviewReason && reasonRequiresNote(reviewReason) && note.trim().length < 3 ? t.danger : t.line}`,
              background: t.canvas, color: t.ink, fontSize: 13,
              outline: 'none', resize: 'vertical',
            }}
          />
        </div>
      )}
    </div>
  );
}

/* ─────────────────────── Local helpers ─────────────────────── */


function VerificationCard({
  row, onOpen, onQuick, disabled,
}: { row: VerificationRow; onOpen: () => void; onQuick: (d: 'approved' | 'rejected' | 'needs_more_info') => void; disabled?: boolean }) {
  const tone =
    row.status === 'pending' || row.status === 'needs_more_info' ? 'warn' :
    row.status === 'approved' || row.status === 'accepted' ? 'ok' :
    row.status === 'rejected' || row.status === 'declined' ? 'danger' : 'neutral';
  return (
    <div style={{
      background: t.surface, border: `1px solid ${t.line}`,
      borderRadius: t.radius.md, padding: 12,
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <button
        onClick={onOpen}
        style={{ all: 'unset', cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'center' }}
      >
        <SquircleAvatar size={36} src={row.avatarUrl ?? null} alt={row.displayName ?? ''} userId={row.requestedBy} hairlineRing />
        <div style={{ flex: 1, minWidth: 0 }}>
          {row.type === 'course_claim' ? (
            <>
              <div style={{ fontSize: 14, fontWeight: 600, color: t.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {row.claimCourseName ?? row.claimBusinessName ?? 'Course claim'}
              </div>
              <div style={{ fontSize: 12, color: t.inkMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Course claim - requested by <InlineProMemberName userId={row.requestedBy}>{row.displayName ?? row.username ?? '-'}</InlineProMemberName> - {formatAgo(row.createdAt, { suffix: true, empty: '-' })}
                {row.claimBusinessName && row.claimBusinessName !== row.claimCourseName ? ` - ${row.claimBusinessName}` : ''}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 14, fontWeight: 600, color: t.ink }}>
                <InlineProMemberName userId={row.requestedBy}>{row.displayName ?? row.username ?? row.requestedBy?.slice(0, 8) ?? '-'}</InlineProMemberName>
              </div>
              <div style={{ fontSize: 12, color: t.inkMuted }}>
                {row.type === 'business' ? 'Business' : row.type === 'wagr' ? [row.wagrName, row.wagrCountry].filter(Boolean).join(' · ') : isProKind(row.kind) ? proKindLabel(row.kind) : 'Golfer'} - {formatAgo(row.createdAt, { suffix: true, empty: '-' })}
              </div>
            </>
          )}
        </div>
        <StatusPill tone={tone}>{row.status}</StatusPill>
      </button>
      {row.type === 'wagr' && <a href={`https://www.wagr.com/playerprofile/${row.wagrSlug}`} target="_blank" rel="noreferrer">Open on WAGR</a>}
      {row.status === 'pending' && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <DrawerBtn icon={<X size={14} />} tone="danger" disabled={disabled} onClick={() => onQuick('rejected')}>Reject</DrawerBtn>
          {(row.type === 'business' || row.type === 'course_claim') && (
            <DrawerBtn icon={<Mail size={14} />} tone="warn" disabled={disabled} onClick={() => onQuick('needs_more_info')}>Needs info</DrawerBtn>
          )}
          <DrawerBtn icon={<CheckCircle2 size={14} />} disabled={disabled} onClick={() => onQuick('approved')}>Approve</DrawerBtn>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: t.inkFaint, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>
        {label}
      </div>
      {children ?? <div style={{ fontSize: 13, color: t.ink, lineHeight: 1.45 }}>{value}</div>}
    </div>
  );
}

function DrawerBtn({
  children, onClick, tone, icon, disabled,
}: { children: React.ReactNode; onClick: () => void; tone?: 'warn' | 'danger'; icon?: React.ReactNode; disabled?: boolean }) {
  const bg = tone === 'danger' ? t.dangerSoft : tone === 'warn' ? t.warnSoft : t.surface;
  const fg = tone === 'danger' ? t.dangerText : tone === 'warn' ? t.warnText : t.ink;
  const border = tone ? 'transparent' : t.line;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '8px 12px', borderRadius: t.radius.md,
        background: bg, color: fg,
        border: `1px solid ${border}`,
        fontSize: 13, fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {icon}{children}
    </button>
  );
}

function SkeletonRows({ n = 6 }: { n?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} style={{
          height: 64, background: t.canvas,
          borderRadius: t.radius.md,
          animation: 'admin-pulse 1.4s ease-in-out infinite',
        }} />
      ))}
      <style>{`@keyframes admin-pulse{0%,100%{opacity:1}50%{opacity:.55}}`}</style>
    </div>
  );
}

function SupportingDocLink({ path }: { path: string }) {
  const [busy, setBusy] = useState(false);
  const open = async () => {
    setBusy(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data, error } = await supabase.storage
        .from('business-verification-docs')
        .createSignedUrl(path, 60 * 10);
      if (error) throw error;
      if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
    } catch (e) {
      console.warn('[verification] signed URL failed', e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      onClick={open}
      disabled={busy}
      style={{
        fontSize: 13, color: t.brandText,
        textDecoration: 'underline', background: 'transparent',
        border: 'none', padding: 0,
        cursor: busy ? 'wait' : 'pointer',
      }}
    >
      {busy ? 'Opening...' : 'View supporting document'}
    </button>
  );
}


/* ─────────────────────── PHASE 5B §1.3 — revoke panel ─────────────────────── */

function RevokePanel({
  reason, setReason, note, setNote, bypass, setBypass, allowBypass,
}: {
  reason: string | null;
  setReason: (v: string | null) => void;
  note: string;
  setNote: (v: string) => void;
  bypass: boolean;
  setBypass: (v: boolean) => void;
  /** §1.3 — the cooldown bypass exists for SYSTEM ACCOUNTS only. */
  allowBypass: boolean;
}) {
  return (
    <div style={{
      background: t.canvas, border: `1px solid ${t.line}`,
      borderRadius: t.radius.md, padding: 10,
      display: 'flex', flexDirection: 'column', gap: 8,
      maxHeight: '46vh', overflowY: 'auto',
    }}>
      <div style={{ fontSize: 11, color: t.inkFaint, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        Reason for revoking <span style={{ color: t.danger }}>(required)</span>
      </div>
      <div style={{ fontSize: 12, color: t.inkMuted, lineHeight: 1.4 }}>
        “Granted in error” reverses a mistaken approval — a decision is terminal, this is the way back.
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {REVOCATION_REASON_OPTIONS.map(opt => {
          const on = reason === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setReason(on ? null : opt.value)}
              aria-pressed={on}
              style={{
                textAlign: 'left', padding: '8px 10px',
                borderRadius: t.radius.md,
                border: `1px solid ${on ? t.danger : t.line}`,
                background: on ? t.dangerSoft : t.surface,
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: t.ink }}>{opt.label}</div>
              <div style={{ fontSize: 12, color: t.inkMuted, lineHeight: 1.35 }}>{opt.hint}</div>
            </button>
          );
        })}
      </div>
      <textarea
        value={note}
        onChange={e => setNote(e.target.value)}
        placeholder="Adds detail to the reason. Required only for 'Other'."
        rows={2}
        style={{
          width: '100%', padding: 10, borderRadius: t.radius.md,
          border: `1px solid ${reason === 'other' && note.trim().length < 3 ? t.danger : t.line}`,
          background: t.surface, color: t.ink, fontSize: 13, outline: 'none', resize: 'vertical',
        }}
      />
      {allowBypass && (
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: t.inkMuted }}>
          <input type="checkbox" checked={bypass} onChange={e => setBypass(e.target.checked)} />
          Bypass the 7-day cooldown (system account)
        </label>
      )}
    </div>
  );
}
