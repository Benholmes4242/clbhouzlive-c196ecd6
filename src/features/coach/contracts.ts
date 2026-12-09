/** Brief 108: confirmation, expiry, privacy and measurement are server-owned. */
export const COACH_CATEGORIES = ['Golf Academy', 'Coach / Instructor'] as const;
export const isCoachCategory = (category?: string | null) => COACH_CATEGORIES.some(c => c === category);
export interface CoachBusiness { id: string; name: string; logo_url?: string | null; slug?: string | null; category?: string | null }
/** Brief 60: search_coaches row — coaching businesses and verified teaching pros, server-ordered. */
export interface CoachCandidate { kind: 'business' | 'pro'; id: string; name: string; avatar_url: string | null; slug: string | null; subtitle: string | null }
/** Naming-flow target: a business, or a pro when kind is 'pro' (id is then the pro's user id). */
export type CoachTarget = CoachBusiness & { kind?: 'business' | 'pro'; subtitle?: string | null; golfers?: number | null; avg_change?: number | null; results_hidden?: boolean; started_at?: string };
/** For a pro coach business_id is null; name/logo_url/slug hold the pro's display name, photo and username. */
export interface MemberCoach { kind?: 'business' | 'pro'; business_id: string | null; coach_user_id?: string | null; name: string; logo_url: string | null; slug: string | null }
export interface MyCoach extends MemberCoach { link_id: string; started_at: string; start_index: number; current_index: number; measured: boolean; change: number | null; show_on_profile: boolean; share_name: boolean; period_set?: boolean; proposed_start?: string | null; proposed_by?: 'golfer' | 'coach' | null; proposed_end?: string | null; show_to_golfers?: boolean; past?: PastCoach[] }
/** Brief 113: a former coach on get_my_coach.past. */
export interface PastCoach { link_id: string; name: string; kind?: 'business' | 'pro'; business_id?: string | null; coach_user_id?: string | null; logo_url?: string | null; slug?: string | null; started_at: string; ended_at: string; start_index?: number | null; end_index?: number | null; change: number | null; proposed_start?: string | null; proposed_end?: string | null; proposed_by?: 'golfer' | 'coach' | null }
/** Brief 123: get_coach_levels; the server owns every level average and hold-back. */
export type CoachLevelKey = 'under_5' | '5_10' | '10_15' | '15_20' | '20_plus';
export interface CoachLevelRow { key: CoachLevelKey; golfers: number; measured: number; change: number | null }
export type CoachLevels = { visible: false } | { visible: true; mine: boolean; results_public: boolean; levels_public: boolean; enough: boolean; golfers: number; needed: number; unmeasured: number; rows: CoachLevelRow[]; viewer: { kind: 'now' | 'start'; key: CoachLevelKey; index: number } | null };
export type CoachReadTarget = { businessId: string | undefined } | { coachUserId: string | undefined };
export interface CoachResults { hidden?: true; results_public?: boolean | null; coached: number; n: number; avg_change?: number | null; down?: number; level?: number; up?: number; months?: Array<{ m: number; n: number; avg: number }>; coached_ever?: number; avg_months?: number | null; step?: number }
export interface CoachGolfer { link_id?: string | null; user_id: string; display_name: string; profile_photo_url: string | null; started_at: string; change: number | null; period_set?: boolean; proposed_start?: string | null; proposed_end?: string | null; proposed_by?: 'golfer' | 'coach' | null }
export interface CoachGolferRequest { link_id: string; user_id: string; display_name: string; profile_photo_url: string | null; requested_at: string; start?: string | null; end?: string | null; past?: boolean; start_index?: number | null; end_index?: number | null; reopen?: boolean; suggested?: boolean; asked_start?: string | null; asked_end?: string | null }
/** Brief 113: a golfer's proposed start waiting on the coach. */
export interface CoachDateChange { link_id: string; user_id: string; display_name: string; profile_photo_url: string | null; proposed_at: string; start: string; end?: string | null; was_start: string; start_index?: number | null; end_index?: number | null }
/** Brief 121: get_coach_peers; peers are server-ordered and never carry a handicap figure. */
export interface CoachPeer { user_id: string; display_name: string; username?: string | null; profile_photo_url: string | null; started_at: string }
export type CoachPeers = { golfer: false } | { golfer: true; sharing: false; link_id: string; others: number } | { golfer: true; sharing: true; link_id: string; others: number; peers: CoachPeer[]; hidden: number };
export interface FormerGolfer { link_id: string; user_id: string; display_name: string; profile_photo_url: string | null; started_at: string; ended_at: string; change: number | null; official_index?: number | null }
export interface CoachPickerGolfer { user_id: string; display_name: string; username: string | null; profile_photo_url: string | null; home_club: string | null; official_index: number | null; status: 'none' | 'golfer' | 'invited' | 'asked' | 'former'; link_id?: string; started_at?: string; ended_at?: string; requested_at?: string }
export interface CoachGolferPicker { following: CoachPickerGolfer[]; results: CoachPickerGolfer[] }
export interface CoachFinderCard extends CoachCandidate { results_hidden: boolean; golfers: number | null; avg_change: number | null; relation: 'current' | 'asked' | 'invited' | 'former' | 'none' }
export interface CoachFinder { following: CoachFinderCard[]; results: CoachFinderCard[] }
export interface CoachGolfers { results_public?: boolean | null; active: number; named: CoachGolfer[]; requests: CoachGolferRequest[]; invites: CoachGolferRequest[]; former?: number; former_list?: FormerGolfer[]; date_changes?: CoachDateChange[] }
export interface CoachRequest extends MemberCoach { link_id: string; requested_at: string; start?: string | null; end?: string | null; reopen?: boolean; suggested?: boolean; asked_start?: string | null; asked_end?: string | null }
export interface MyCoachRequests { pending: CoachRequest | null; invites: CoachRequest[]; past_pending?: CoachRequest[] }
export function coachTargetParts(target?: CoachReadTarget) {
  if (target && 'coachUserId' in target) return { kind: 'pro', id: target.coachUserId, args: { p_coach_user_id: target.coachUserId } };
  const id = target && 'businessId' in target ? target.businessId : undefined;
  return { kind: 'business', id, args: { p_business_id: id } };
}
export const coachKeys = {
  mine: (viewer?: string) => ['get_my_coach', viewer ?? null] as const,
  member: (id?: string, viewer?: string) => ['get_member_coach', id ?? null, viewer ?? null] as const,
  results: (target?: CoachReadTarget, viewer?: string) => ['get_coach_results', coachTargetParts(target).kind, coachTargetParts(target).id ?? null, viewer ?? null] as const,
  golfers: (target?: CoachReadTarget, viewer?: string) => ['get_coach_golfers', coachTargetParts(target).kind, coachTargetParts(target).id ?? null, viewer ?? null] as const,
  peers: (target?: CoachReadTarget, viewer?: string) => ['get_coach_peers', coachTargetParts(target).kind, coachTargetParts(target).id ?? null, viewer ?? null] as const,
  levels: (target?: CoachReadTarget, viewer?: string) => ['get_coach_levels', coachTargetParts(target).kind, coachTargetParts(target).id ?? null, viewer ?? null] as const,
  requests: (viewer?: string) => ['get_my_coach_requests', viewer ?? null] as const,
  past: (viewer?: string) => ['get_my_past_coaches', viewer ?? null] as const,
  picker: (target: CoachReadTarget, query: string) => ['coach_golfer_picker', coachTargetParts(target).kind, coachTargetParts(target).id ?? null, query] as const,
  finder: (query: string) => ['coach_finder', query] as const,
};
export const coachId = (c: Pick<MemberCoach, 'business_id' | 'coach_user_id'>) => c.business_id ?? c.coach_user_id ?? null;
export const coachRoute = (c: Pick<MemberCoach, 'kind' | 'business_id' | 'coach_user_id' | 'slug'>) => c.kind === 'pro' ? `/profile/${c.slug || c.coach_user_id}` : `/business/${c.slug || c.business_id}`;
export const formatCoachChange = (value: number) => value < 0 ? `−${Math.abs(value).toFixed(1)}` : value > 0 ? `+${value.toFixed(1)}` : '0.0';
export function coachWhen(start: string, now = new Date()) {
  const date = new Date(start);
  if (date.toDateString() === now.toDateString()) return { key: 'today', month: '', year: date.getFullYear() };
  return { key: date.getFullYear() === now.getFullYear() ? 'month' : 'year', month: date.toLocaleDateString('en-GB', { month: 'long' }), year: date.getFullYear() };
}
export const coachDate = (start: string) => new Date(start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
