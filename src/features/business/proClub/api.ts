/** Brief 215: pros and their clubs. These RPCs own every rule (who may ask, the
 * 30 days after a decline, who may answer); the client shows what they return
 * and never works a date or a permission out for itself. Called exactly as the
 * Brief 116 profile-people RPCs are, through the same helper.
 */
import { profilePeopleRpc } from '@/features/business/profilePeople/api';

export interface ClubProListing {
  id: string;
  status: 'pending' | 'accepted' | 'declined';
  asked_by: 'person' | 'business' | null;
  job_title: string | null;
  created_at: string;
  /** London calendar day 'YYYY-MM-DD', already worked out by the database. */
  ask_again_from: string | null;
}
export interface ClubProViewer {
  is_pro: boolean;
  pro_kind: string | null;
  on_team: boolean;
  can_ask: boolean;
  listing: ClubProListing | null;
  /* Brief 216. normalizeViewer always sets these three; they are optional in the type only so
     fixtures written before Brief 216 still compile. Absent reads as null / false. */
  /** Brief 216: is the viewer's own team row shown publicly; null when they are not on this team. */
  team_shown?: boolean | null;
  /** Their team job title, trimmed; null when they have none. */
  team_title?: string | null;
  /** Verified pro on this golf club's team whose team row is hidden. Never true with can_ask. */
  can_show?: boolean;
}
export interface ClubProRow {
  user_id: string;
  display_name: string | null;
  username: string | null;
  profile_photo_url: string | null;
  job_title: string | null;
  pro_kind: string | null;
  pro_tour: string | null;
  source?: string | null;
}
export interface ClubProBusiness { id: string; name: string; slug: string | null; logo_url: string | null }
export interface CourseClubPros { business: ClubProBusiness | null; pros: ClubProRow[]; viewer: ClubProViewer | null }
export interface ProClub { business_id: string; name: string; slug: string | null; job_title: string | null }
export interface ClubSearchRow {
  business_id: string;
  name: string;
  slug: string | null;
  logo_url: string | null;
  city: string | null;
  region: string | null;
  viewer: ClubProViewer | null;
}
export interface ClubProRequestResult { id: string; status: 'pending' | 'accepted' }

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

/** Anything that is not the documented shape reads as "no data", never as a club. */
export function normalizeViewer(value: unknown): ClubProViewer | null {
  if (!isObject(value)) return null;
  const listing = isObject(value.listing) && typeof value.listing.id === 'string' ? value.listing as unknown as ClubProListing : null;
  const teamTitle = typeof value.team_title === 'string' ? value.team_title.trim() : '';
  return { is_pro: value.is_pro === true, pro_kind: typeof value.pro_kind === 'string' ? value.pro_kind : null, on_team: value.on_team === true, can_ask: value.can_ask === true, listing,
    team_shown: typeof value.team_shown === 'boolean' ? value.team_shown : null, team_title: teamTitle || null, can_show: value.can_show === true };
}
export function normalizeCoursePros(value: unknown): CourseClubPros | null {
  if (!isObject(value)) return null;
  const business = isObject(value.business) && typeof value.business.id === 'string' && typeof value.business.name === 'string' ? value.business as unknown as ClubProBusiness : null;
  const pros = Array.isArray(value.pros) ? value.pros.filter((row): row is ClubProRow => isObject(row) && typeof row.user_id === 'string') : [];
  return { business, pros, viewer: normalizeViewer(value.viewer) };
}
export function normalizeProClub(value: unknown): ProClub | null {
  return isObject(value) && typeof value.business_id === 'string' && typeof value.name === 'string' && value.name.trim() ? value as unknown as ProClub : null;
}

export const proClubApi = {
  coursePros: async (courseId: string) => normalizeCoursePros(await profilePeopleRpc<unknown>('get_course_club_pros', { p_course_id: courseId })),
  askState: async (businessId: string) => normalizeViewer(await profilePeopleRpc<unknown>('get_club_pro_ask_state', { p_business_id: businessId })),
  proClub: async (userId: string) => normalizeProClub(await profilePeopleRpc<unknown>('get_pro_club', { p_user_id: userId })),
  search: async (query: string) => {
    const rows = await profilePeopleRpc<unknown>('search_clubs_for_pro', { p_query: query });
    return (Array.isArray(rows) ? rows : []).filter((row): row is ClubSearchRow => isObject(row) && typeof row.business_id === 'string' && typeof row.name === 'string')
      .map(row => ({ ...row, viewer: normalizeViewer(row.viewer) }));
  },
  request: (businessId: string, title: string) => profilePeopleRpc<ClubProRequestResult>('request_club_pro', { p_business_id: businessId, p_job_title: title.trim() }),
  respond: (id: string, accept: boolean) => profilePeopleRpc<'accepted' | 'declined'>('respond_club_pro_request', { p_id: id, p_accept: accept }),
  /** Brief 215b: withdraws only a request still waiting; refuses with not_pending once the club has answered. */
  cancel: (id: string) => profilePeopleRpc<unknown>('cancel_club_pro_request', { p_id: id }),
  /** Brief 216: a pro on the club's team shows their own team row; the title is needed only when they have none. */
  showMe: (businessId: string, title?: string | null) => profilePeopleRpc<{ shown: true; job_title: string | null }>('show_me_as_club_pro', { p_business_id: businessId, p_job_title: title ?? null }),
};

const CODES = ['not_a_pro', 'not_a_club', 'title_required', 'title_too_long', 'already_on_team', 'already_listed', 'already_asked', 'ask_again_later', 'not_allowed', 'not_pending'] as const;
export type ProClubErrorCode = typeof CODES[number];
/** The database names each refusal in the error message. */
export function proClubErrorCode(error: unknown): ProClubErrorCode | null {
  const message = isObject(error) && typeof error.message === 'string' ? error.message : '';
  return CODES.find(code => message.includes(code)) ?? null;
}
/** ask_again_later carries its date in the error DETAIL as 'YYYY-MM-DD'. */
export function askAgainDetail(error: unknown): string | null {
  if (!isObject(error)) return null;
  for (const part of [error.details, error.detail, error.message]) {
    const match = typeof part === 'string' ? /\d{4}-\d{2}-\d{2}/.exec(part) : null;
    if (match) return match[0];
  }
  return null;
}

export const TEACHING_ROLE_CHIPS = ['Head Professional', 'PGA Professional', 'Teaching Professional', 'Assistant Professional'] as const;
export const TOUR_ROLE_CHIP = 'Touring Professional';
export const roleChipsFor = (proKind: string | null | undefined): readonly string[] => proKind === 'tour_pro' ? [TOUR_ROLE_CHIP] : TEACHING_ROLE_CHIPS;

/** The team job title limit (not PROFILE_TITLE_MAX, which belongs to profile-only listings). */
export const TEAM_JOB_TITLE_MAX = 40;

export type ClubProCardKind = 'ask' | 'waiting' | 'declined' | 'show';
/** Which card the viewer gets under a pros list; null means none (Brief 215 §2). */
export function clubProCardKind(viewer: ClubProViewer | null | undefined): ClubProCardKind | null {
  if (!viewer) return null;
  if (viewer.can_show) return 'show';
  if (viewer.can_ask) return 'ask';
  const listing = viewer.listing;
  if (listing?.status === 'pending' && listing.asked_by === 'person') return 'waiting';
  if (listing?.status === 'declined' && listing.ask_again_from) return 'declined';
  return null;
}
