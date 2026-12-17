/** Brief 215c §2: a business with no logo shows its first and last initials on
 * the app's standard dark fallback fill, keyed on the business id, exactly as
 * search's ClubRow does. The tile's class supplies size and shape only; a real
 * logo image never comes through here.
 */
import { AVATAR_FALLBACK_INK, avatarFallbackFill, getInitialsFromName } from '@/lib/avatarFallback';

export function clubLogoFallbackStyle(businessId: string | null | undefined) {
  return { background: avatarFallbackFill(businessId), color: AVATAR_FALLBACK_INK } as const;
}

export function ClubLogoFallback({ className, businessId, name }: { className: string; businessId: string | null | undefined; name: string }) {
  return <span className={className} data-club-logo-fallback style={clubLogoFallbackStyle(businessId)}>{getInitialsFromName(name)}</span>;
}
