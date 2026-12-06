import type { ProfilePerson } from './api';
export const PROFILE_TITLE_MAX = 60;
export const validProfileTitle = (value: string) => value.trim().length > 0 && value.trim().length <= PROFILE_TITLE_MAX;
export const personFirst = (name: string | null | undefined) => name?.trim().split(/\s+/)[0] || 'They';
export const profileError = (error: unknown) => error && typeof error === 'object' && 'message' in error ? String(error.message) : '';
export function sortProfilePeople(people: ProfilePerson[]) {
  const rank = { pending: 0, accepted: 1, declined: 2 };
  return [...people].sort((a, b) => rank[a.status] - rank[b.status] || a.created_at.localeCompare(b.created_at));
}