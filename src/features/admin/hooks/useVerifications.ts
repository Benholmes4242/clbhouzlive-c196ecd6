import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { refreshAdminQueues } from '@/features/admin/lib/adminQueueRefresh';
import { isProKind } from '@/features/pro-verification/proRules';
import { invalidateAmateurMembers } from '@/features/amateur-ranking/amateurMembersCache';

/** Brief 240. The `error` sentence of a function's JSON reply, or null. */
export function serverErrorText(bodyText: string): string | null {
  try {
    const said = JSON.parse(bodyText)?.error;
    return typeof said === 'string' && said.trim().length > 0 ? said.trim() : null;
  } catch { return null; }
}

export type BusinessDecision = 'approved' | 'rejected' | 'needs_more_info';
export type GolferDecision = 'approved' | 'rejected';
export type CourseClaimDecision = 'approved' | 'rejected' | 'needs_more_info';

export interface VerificationRow {
  id: string;
  type: 'business' | 'golfer' | 'course_claim' | 'wagr';
  status: string;
  requestedBy: string | null;
  createdAt: string;
  reviewedAt: string | null;
  /** PHASE 4 §4 — the audit trail. reviewed_by was already written by the RPCs. */
  reviewedBy?: string | null;
  reviewerName?: string | null;
  /** PHASE 4 §3 — the structured decision reason. Null on pre-Phase-4 rows. */
  reviewReason?: string | null;
  /** PHASE 4 §5 — quorum state. required_approvals defaults to 1. */
  approvalCount?: number | null;
  requiredApprovals?: number | null;
  note: string | null;
  adminNote: string | null;
  businessId?: string;
  domain?: string | null;
  domainConfirmed?: boolean | null;
  proofMethod?: string | null;
  proofValue?: string | null;
  proofMetadata?: Record<string, unknown> | null;
  contactEmail?: string | null;
  contactRole?: string | null;
  evidenceUrl?: string | null;
  proofDocumentUrl?: string | null;
  inviteReason?: string | null;
  /** BRIEF 1 §8 — pro request fields (kinds tour_pro / teaching_pro). */
  kind?: string | null;
  proTour?: string | null;
  proTourCode?: string | null;
  proBody?: string | null;
  proClub?: string | null;
  proMembershipNumber?: string | null;
  proLink?: string | null;
  proNoProfile?: boolean | null;
  proHowToCheck?: string | null;
  proPlayerId?: string | null;
  wagrName?: string | null;
  wagrCountry?: string | null;
  wagrSlug?: string | null;
  displayName?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
  // course-claim only
  claimBusinessName?: string | null;
  claimCourseName?: string | null;
  claimClubId?: string | null;
  claimSourceCourseId?: string | null;
  claimProofNote?: string | null;
  /**
   * True when the business referenced by this course claim is already verified
   * via another path (e.g. an approved business_verification_request). Surfaced
   * so the admin reviewing the claim has cross-path context - claims are about
   * club ownership, not just the verified tick.
   */
  businessAlreadyVerified?: boolean | null;
}

export async function fetchVerifications(): Promise<VerificationRow[]> {
  const [biz, golfer, claims, wagr] = await Promise.all([
    supabase
      .from('business_verification_requests')
      .select('id, status, requested_by, created_at, reviewed_at, reviewed_by, review_reason, approval_count, required_approvals, note, admin_note, business_id, domain, domain_confirmed, proof_method, proof_value, proof_metadata, proof_document_url, contact_email, contact_role')
      .neq('status', 'draft')
      .order('created_at', { ascending: false }),
    supabase
      .from('golfer_verification_requests')
      .select('id, status, user_id, invited_by, kind, pro_tour, pro_tour_code, pro_body, pro_club, pro_membership_number, pro_link, pro_no_profile, pro_how_to_check, pro_player_id, created_at, reviewed_at, reviewed_by, review_reason, note, admin_note, evidence_url, invite_reason')
      .order('created_at', { ascending: false }),
    supabase
      .from('course_claim_requests')
      .select('id, status, business_id, club_id, source_course_id, proof_note, admin_note, created_at, reviewed_at, requested_by')
      .order('created_at', { ascending: false }),
    supabase.from('amateur_rank_links').select('*').order('requested_at', { ascending: false }),
  ]);

  /* BRIEF 1 §8 — a failed read must surface, never become an empty queue. */
  if (biz.error) throw biz.error;
  if (golfer.error) throw golfer.error;
  if (claims.error) throw claims.error;
  if (wagr.error) throw wagr.error;

  // Enrich course-claim rows with business name + course label
  const claimRows = claims.data ?? [];
  const claimBusinessIds = [...new Set(claimRows.map((c: any) => c.business_id).filter(Boolean))];
  const claimClubIds = [...new Set(claimRows.map((c: any) => c.club_id).filter(Boolean))];
  const claimSourceCourseIds = [...new Set(claimRows.map((c: any) => c.source_course_id).filter(Boolean))];

  const [claimBizMap, claimCourseBySource, claimCourseByClub] = await Promise.all([
    claimBusinessIds.length
      ? supabase.from('business_accounts').select('id, name, is_verified').in('id', claimBusinessIds)
      : Promise.resolve({ data: [] as any[] }),
    claimSourceCourseIds.length
      ? supabase.from('golf_courses').select('id, name').in('id', claimSourceCourseIds)
      : Promise.resolve({ data: [] as any[] }),
    claimClubIds.length
      ? supabase.from('golf_courses').select('id, name, club_id').in('club_id', claimClubIds)
      : Promise.resolve({ data: [] as any[] }),
  ]);

  const bizNameById = new Map(((claimBizMap.data ?? []) as any[]).map((b) => [b.id, b.name]));
  const bizVerifiedById = new Map(((claimBizMap.data ?? []) as any[]).map((b) => [b.id, !!b.is_verified]));
  const courseNameBySourceId = new Map(((claimCourseBySource.data ?? []) as any[]).map((c) => [c.id, c.name]));
  const courseNameByClubId = new Map<string, string>();
  for (const c of (claimCourseByClub.data ?? []) as any[]) {
    if (c.club_id && !courseNameByClubId.has(c.club_id)) courseNameByClubId.set(c.club_id, c.name);
  }

  const rows: VerificationRow[] = [
    ...(wagr.data ?? []).map(r => ({
      id: r.user_id, type: 'wagr' as const, status: r.status, requestedBy: r.user_id,
      createdAt: r.requested_at, reviewedAt: r.reviewed_at, reviewedBy: r.reviewed_by,
      note: null, adminNote: r.review_note, wagrName: r.wagr_name, wagrCountry: r.wagr_country, wagrSlug: r.wagr_slug,
    })),
    ...(biz.data ?? []).map((r: any) => ({
      id: r.id, type: 'business' as const, status: r.status,
      requestedBy: r.requested_by, createdAt: r.created_at, reviewedAt: r.reviewed_at,
      reviewedBy: r.reviewed_by ?? null,
      reviewReason: r.review_reason ?? null,
      approvalCount: r.approval_count ?? 0,
      requiredApprovals: r.required_approvals ?? 1,
      note: r.note, adminNote: r.admin_note, businessId: r.business_id,
      domain: r.domain, domainConfirmed: r.domain_confirmed,
      proofMethod: r.proof_method ?? null,
      proofValue: r.proof_value ?? null,
      proofMetadata: r.proof_metadata ?? null,
      proofDocumentUrl: r.proof_document_url ?? null,
      contactEmail: r.contact_email ?? null,
      contactRole: r.contact_role ?? null,
    })),
    /* BRIEF 1 §8 — the subject is user_id, never the inviter: the queue shows
       the member under review. invited_by stays available for legacy rows. */
    ...(golfer.data ?? []).map(r => ({
      id: r.id, type: 'golfer' as const, status: r.status,
      requestedBy: r.user_id ?? r.invited_by, createdAt: r.created_at, reviewedAt: r.reviewed_at,
      reviewedBy: r.reviewed_by ?? null,
      reviewReason: r.review_reason ?? null,
      note: r.note, adminNote: r.admin_note,
      evidenceUrl: r.evidence_url, inviteReason: r.invite_reason,
      kind: r.kind ?? null,
      proTour: r.pro_tour ?? null,
      proTourCode: r.pro_tour_code ?? null,
      proBody: r.pro_body ?? null,
      proClub: r.pro_club ?? null,
      proMembershipNumber: r.pro_membership_number ?? null,
      proLink: r.pro_link ?? null,
      proNoProfile: r.pro_no_profile ?? null,
      proHowToCheck: r.pro_how_to_check ?? null,
      proPlayerId: r.pro_player_id ?? null,
    })),
    ...claimRows.map((r: any) => ({
      id: r.id, type: 'course_claim' as const, status: r.status,
      requestedBy: r.requested_by, createdAt: r.created_at, reviewedAt: r.reviewed_at,
      note: r.proof_note ?? null, adminNote: r.admin_note ?? null,
      businessId: r.business_id,
      claimBusinessName: bizNameById.get(r.business_id) ?? null,
      claimCourseName:
        (r.source_course_id ? courseNameBySourceId.get(r.source_course_id) : null) ??
        (r.club_id ? courseNameByClubId.get(r.club_id) : null) ??
        null,
      claimClubId: r.club_id ?? null,
      claimSourceCourseId: r.source_course_id ?? null,
      claimProofNote: r.proof_note ?? null,
      businessAlreadyVerified: r.business_id ? (bizVerifiedById.get(r.business_id) ?? false) : null,
    })),
  ];

  // PHASE 4 §4.2 — resolve reviewers in the SAME profile read as applicants;
  // "who decided" is worthless as a raw uuid.
  const userIds = [...new Set([
    ...rows.map(r => r.requestedBy),
    ...rows.map(r => r.reviewedBy ?? null),
  ].filter(Boolean))] as string[];
  if (userIds.length) {
    const { data: profiles } = await supabase
      .from('user_profiles')
      .select('id, display_name, username, profile_photo_url')
      .in('id', userIds);
    const map = new Map((profiles ?? []).map(p => [p.id, p]));
    for (const r of rows) {
      const p = r.requestedBy ? map.get(r.requestedBy) : null;
      r.displayName = p?.display_name ?? null;
      r.username = p?.username ?? null;
      r.avatarUrl = p?.profile_photo_url ?? null;
      const rev = r.reviewedBy ? map.get(r.reviewedBy) : null;
      r.reviewerName = rev?.display_name ?? rev?.username ?? null;
    }
  }

  return rows.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

// WAGR decision notifications belong to wagr_link_decision_notify; the client only reviews, invalidates and syncs approvals.
export async function reviewWagrClaim(userId: string, approve: boolean, note: string) {
  const reviewed = await supabase.rpc('admin_review_wagr_link', { p_user: userId, p_approve: approve, p_note: note });
  if (reviewed.error) throw reviewed.error;
  invalidateAmateurMembers();
  if (approve) {
    const synced = await supabase.functions.invoke('sync-amateur-rankings', { body: { user_id: userId } });
    if (synced.error || synced.data?.errored > 0) throw new Error(synced.error?.message ?? 'Approved, but the WAGR sync failed.');
  }
}

export function useVerifications() {
  const qc = useQueryClient();
  const { data = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-v2', 'verifications'],
    queryFn: fetchVerifications,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  const reviewMutation = useMutation({
    mutationFn: async ({
      id, type, decision, adminNote, reviewReason, playerId,
    }: {
      id: string;
      type: 'business' | 'golfer' | 'course_claim' | 'wagr';
      decision: BusinessDecision | GolferDecision | CourseClaimDecision;
      adminNote: string;
      /**
       * PHASE 4 §3 — structured reason for reject / needs-more-info. Sent
       * alongside admin_notes, never instead of it. Omitted for approvals.
       */
      reviewReason?: string | null;
      /** BRIEF 1 §8 — the chosen sr_players match on a pro approval. */
      playerId?: string | null;
    }) => {
      // Shared edge-function error classifier (used by business + course_claim)
      // Brief 240: withServerWords carries the function's own sentence to the
      // toast (course claims only), so a refusal reads as it was written.
      const classifyEdgeError = async (error: any, withServerWords = false) => {
        const ctx = error?.context;
        const status = ctx?.status ?? error?.status;
        let bodyText = '';
        try { bodyText = typeof ctx?.text === 'function' ? await ctx.text() : ''; } catch { /* ignore */ }
        const combined = `${error?.message || ''} ${bodyText}`.toLowerCase();
        if (status === 409 || combined.includes('not pending') || combined.includes('already')) {
          const e: any = new Error('already_actioned');
          e.alreadyActioned = true;
          return e;
        }
        if (withServerWords) {
          const said = serverErrorText(bodyText);
          if (said) return new Error(said);
        }
        return new Error(error?.message || 'Edge function error');
      };

      if (type === 'wagr') {
        if (decision === 'needs_more_info') throw new Error('WAGR claims support approve or reject only.');
        await reviewWagrClaim(id, decision === 'approved', adminNote);
        return;
      }

      if (type === 'business') {
        // Route through edge functions so is_verified flips + emails fire.
        const fn =
          decision === 'approved' ? 'verify-business-approve' :
          decision === 'rejected' ? 'verify-business-reject' :
          'verify-business-request-info';
        const { data, error } = await supabase.functions.invoke(fn, {
          body: {
            request_id: id,
            admin_notes: adminNote || null,
            // Widening, not bypassing: the edge functions ignore an unknown
            // reason and still work when it is absent.
            ...(decision === 'approved' ? {} : { review_reason: reviewReason ?? null }),
          },
        });
        if (error) throw await classifyEdgeError(error);
        if (!data?.ok) {
          const msg = String(data?.error || '').toLowerCase();
          if (msg.includes('not pending') || msg.includes('already')) {
            const e: any = new Error('already_actioned');
            e.alreadyActioned = true;
            throw e;
          }
          throw new Error(data?.error || 'Failed to update verification');
        }
        return { quorumPending: data?.completed === false, approvalCount: data?.approval_count, requiredApprovals: data?.required_approvals };
      }

      if (type === 'course_claim') {
        const fn =
          decision === 'approved' ? 'approve-course-claim' :
          decision === 'rejected' ? 'reject-course-claim' :
          'request-info-course-claim';
        const { data, error } = await supabase.functions.invoke(fn, {
          body: decision === 'approved'
            ? { request_id: id }
            : { request_id: id, admin_notes: adminNote || null },
        });
        if (error) throw await classifyEdgeError(error, true);
        if (data && data.ok === false) {
          const msg = String(data?.error || '').toLowerCase();
          if (msg.includes('not pending') || msg.includes('already')) {
            const e: any = new Error('already_actioned');
            e.alreadyActioned = true;
            throw e;
          }
          throw new Error(data?.error || 'Failed to update claim');
        }
        return;
      }

      /* PHASE 5B §5.2 — the golfer branch used to UPDATE the row from the
         client: no gate, no audit entry, no email, no reason. It now goes
         through the same shape as a business decision. §5.5: needs_more_info
         is refused with a sentence, not an exception message. */
      if (decision === 'needs_more_info') {
        const e = new Error(
          'An invited golfer has nothing further to supply, so “needs info” does not apply here.',
        ) as Error & { notApplicable?: boolean };
        e.notApplicable = true;
        throw e;
      }
      const { data, error } = await supabase.functions.invoke('verify-golfer-decision', {
        body: { request_id: id, decision, reason: reviewReason ?? null, admin_note: adminNote || null, player_id: playerId ?? null },
      });
      if (error) throw await classifyEdgeError(error);
      if (data && data.ok === false) {
        const msg = String(data?.error || '').toLowerCase();
        if (msg.includes('not pending') || msg.includes('already')) {
          const e = new Error('already_actioned') as Error & { alreadyActioned?: boolean };
          e.alreadyActioned = true;
          throw e;
        }
        throw new Error(data?.error || 'Failed to update verification');
      }
    },

    onSuccess: (res: any, { decision }) => {
      if (res?.quorumPending) {
        toast.info(
          `Approval recorded (${res.approvalCount}/${res.requiredApprovals}) - a second reviewer must confirm.`,
        );
        return;
      }
      const label =
        decision === 'approved' ? 'approved' :
        decision === 'rejected' ? 'rejected' :
        'sent back for more info';
      toast.success(`Request ${label}`);
    },
    onError: (e: any) => {
      if (e?.alreadyActioned) {
        toast.info('Request was already actioned — refreshing.');
        return;
      }
      toast.error(e?.message || 'Failed to update verification');
    },
    // Approve, reject and needs-more-info all land here, so all three refresh
    // identically. Awaited so the mutation is not "settled" until the queue,
    // the tab counts and the member-facing status have actually refetched.
    onSettled: async () => {
      await refreshAdminQueues(qc, [
        ['business-verification-request'],
        ['business-account-verification-status'],
        ['course-claim'],
        ['course-claim-status'],
      ]);
    },
  });

  /**
   * PHASE 5B §1 — REVOCATION. The RPC already existed and had run twice in
   * production; it was simply unreachable from the console. This routes through
   * an admin-gated edge function so the email and push fire with it.
   */
  const revokeMutation = useMutation({
    mutationFn: async ({
      businessId, reason, adminNote, bypassCooldown,
    }: {
      businessId: string;
      reason: string;
      adminNote?: string | null;
      /** §1.3 — offered for system accounts only; the server enforces that too. */
      bypassCooldown?: boolean;
    }) => {
      const { data, error } = await supabase.functions.invoke('verify-business-revoke', {
        body: { business_id: businessId, reason, admin_note: adminNote || null, bypass_cooldown: !!bypassCooldown },
      });
      if (error) throw new Error(error.message || 'Failed to revoke verification');
      if (data && data.ok === false) throw new Error(data.error || 'Failed to revoke verification');
      return data;
    },
    onSuccess: () => toast.success('Verification revoked — the business has been notified.'),
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Failed to revoke verification'),
    onSettled: async () => {
      await refreshAdminQueues(qc, [
        ['business-account-verification-status'],
        ['business-verification-request'],
        ['business-verification-evidence'],
      ]);
    },
  });

  /** PHASE 5B §5.4 — removing a golfer's badge, with a reason and a notification. */
  const removeGolferMutation = useMutation({
    mutationFn: async ({ userId, reason, adminNote }: { userId: string; reason: string; adminNote?: string | null }) => {
      const { data, error } = await supabase.functions.invoke('verify-golfer-decision', {
        body: { user_id: userId, decision: 'removed', reason, admin_note: adminNote || null },
      });
      if (error) throw new Error(error.message || 'Failed to remove verification');
      if (data && data.ok === false) throw new Error(data.error || 'Failed to remove verification');
      return data;
    },
    onSuccess: () => toast.success('Verification removed — the golfer has been notified.'),
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Failed to remove verification'),
    onSettled: async () => { await refreshAdminQueues(qc); },
  });

  /** BRIEF 1 §8 — a verified pro's row offers "Change tour player". */
  const setProPlayerLinkMutation = useMutation({
    mutationFn: async ({ userId, playerId }: { userId: string; playerId: string }) => {
      const { error } = await supabase.rpc('set_pro_player_link', { p_user_id: userId, p_player_id: playerId });
      if (error) throw error;
    },
    onSuccess: () => toast.success('Tour player linked.'),
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Failed to link the tour player'),
    onSettled: async () => { await refreshAdminQueues(qc); },
  });

  const counts = {
    all: data.length,
    pending: data.filter(v => v.status === 'pending').length,
    business: data.filter(v => v.type === 'business' && v.status === 'pending').length,
    golfer: data.filter(v => v.type === 'golfer' && v.status === 'pending' && !isProKind(v.kind)).length,
    pro: data.filter(v => v.type === 'golfer' && v.status === 'pending' && isProKind(v.kind)).length,
    wagr: data.filter(v => v.type === 'wagr' && v.status === 'pending').length,
    courseClaim: data.filter(v => v.type === 'course_claim' && v.status === 'pending').length,
  };

  return { data, isLoading, refetch, counts, reviewMutation, revokeMutation, removeGolferMutation, setProPlayerLinkMutation };

}

/**
 * Detects when a business verification request's proof matches an already-approved
 * request on a *different* business. Returns the conflicting business id + name when
 * a duplicate exists, otherwise null.
 */
export function useProofConflict(active: VerificationRow | null) {
  return useQuery({
    queryKey: [
      'verification-proof-conflict',
      active?.id,
      active?.proofMethod,
      active?.proofValue,
      active?.businessId,
    ],
    enabled:
      !!active &&
      active.type === 'business' &&
      !!active.proofMethod &&
      !!active.proofValue &&
      !!active.businessId,
    queryFn: async () => {
      if (!active?.proofMethod || !active.proofValue || !active.businessId) return null;
      const { data, error } = await supabase
        .from('business_verification_requests')
        .select('business_id, reviewed_at, proof_value')
        .eq('proof_method', active.proofMethod)
        .eq('proof_value', active.proofValue)
        .eq('status', 'approved')
        .neq('business_id', active.businessId)
        .limit(1);
      if (error) throw error;
      if (!data?.length) return null;
      const conflictBusinessId = data[0].business_id as string;
      const { data: biz } = await supabase
        .from('business_accounts')
        .select('name')
        .eq('id', conflictBusinessId)
        .maybeSingle();
      return {
        businessId: conflictBusinessId,
        businessName: biz?.name ?? 'another business',
        /** PHASE 4 §2.3 — WHEN it was approved, so the reviewer can judge. */
        approvedAt: (data[0] as { reviewed_at?: string | null }).reviewed_at ?? null,
        proofValue: (data[0] as { proof_value?: string | null }).proof_value ?? null,
      };
    },
    staleTime: 30_000,
  });
}
