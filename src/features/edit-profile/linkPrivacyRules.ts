/** EP4 presentation mappings; persisted values remain the existing personal-profile schema. */
import type { ProfileFormData } from '@/components/profile/profile-wizard/types';
import type { VisibilityValue } from '@/components/profile/edit-v2/VisibilityDropdown';

export const PERSONAL_SOCIALS = [
  { key: 'instagramHandle', label: 'Instagram', placeholder: 'Instagram username', icon: 'instagram' },
  { key: 'twitterHandle', label: 'X', placeholder: 'X username', icon: 'twitter' },
  { key: 'tiktokHandle', label: 'TikTok', placeholder: 'TikTok username', icon: 'tiktok' },
  { key: 'youtubeHandle', label: 'YouTube', placeholder: 'YouTube channel', icon: 'youtube' },
] as const;
export const PROFILE_VISIBILITY_OPTIONS: { value: VisibilityValue; label: string }[] = [
  { value: 'public', label: 'Everyone' }, { value: 'followers', label: 'Followers & Friends' },
  { value: 'friends', label: 'Friends only' }, { value: 'private', label: 'Only me' },
];
export const HANDICAP_VISIBILITY_OPTIONS = [
  { value: 'public', label: 'Everyone' }, { value: 'friends', label: 'Friends only' }, { value: 'private', label: 'Only me' },
] as const;
export const websiteDisplay = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/+$/, '');
export const socialsDisplay = (form: Pick<ProfileFormData, typeof PERSONAL_SOCIALS[number]['key']>) => PERSONAL_SOCIALS.filter(s => form[s.key].trim()).map(s => s.label).join(', ');
export const profileVisibilityLabel = (value: string) => PROFILE_VISIBILITY_OPTIONS.find(o => o.value === value)?.label ?? 'Everyone';
export const handicapVisibilityLabel = (value: string) => HANDICAP_VISIBILITY_OPTIONS.find(o => o.value === value)?.label ?? 'Everyone';
/** Brief 166: a pasted profile link is stored as its handle, never as the link.
 * A link keeps only its last path segment (query and hash dropped); every
 * leading '@' is stripped. A link with no path segment has no handle. */
export function socialHandle(raw: string): string {
  let s = raw.trim();
  if (/^(https?:\/\/|www\.)/i.test(s) || /^[^\s/]+\.[^\s/]+\//.test(s)) {
    const parts = s.replace(/[?#].*$/, '').replace(/^https?:\/\//i, '').split('/').filter(Boolean);
    s = parts.length > 1 ? parts[parts.length - 1] : '';
  }
  return s.replace(/^@+/, '').trim();
}
/** Brief 167 §8: what the Websites error offers. The validation rule is
 * unchanged (a web address starts with http:// or https://), so the suggestion
 * always carries the scheme; a bare word borrows the mock's .co.uk. */
export function websiteSuggestion(raw: string): string {
  const host = raw.trim().replace(/^[a-z]+:\/*/i, '').replace(/\s+/g, '').replace(/^\/+/, '');
  if (!host) return 'https://yourclub.co.uk';
  return `https://${/\.[a-z]{2,}/i.test(host) ? host : `${host}.co.uk`}`;
}
