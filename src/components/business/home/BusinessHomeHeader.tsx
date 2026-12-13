/**
 * CB66 — Business home, section 1: the header (switcher, identity, buttons).
 * Values are literal from the signed-off mocks.
 *
 * Ownership:
 * - Brief 184: verification and the course claim are Do next rows (doNext.ts);
 *   the header reads neither and renders no status row.
 * - The ··· menu is owner/admin only; Delete is owner only.
 * - Share goes through `shareBusinessProfile` (shared with BusinessProfilePage).
 * - Business colour: memberships carry no colour field, so initials sit on a
 *   deterministic gradient picked from the business id.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ListingStatusLine } from '@/features/business-listing/ListingStatusLine';
import { listingStatusOf } from '@/features/business-listing/listingStatus';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal, Plus, Eye, Share, Trash2 } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { getCityCountry } from '@/lib/locationDisplay';
import type { BusinessMembership } from '@/hooks/useMyBusinesses';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { shareBusinessProfile, businessProfileShareUrl } from '@/lib/business/shareBusinessProfile';
import { isProtectedBusiness } from '@/lib/business/clbhouzAccount';
import { Skeleton } from '@/components/ui/skeleton';

/* Literal mock values. */
export const H = {
  ink: '#F8FAFC',
  mute: 'rgba(248,250,252,0.62)',
  dim: 'rgba(248,250,252,0.42)',
  line: 'rgba(255,255,255,0.08)',
  card: '#17171B',
  onInk: '#0B0B0D',
  btnHair: 'rgba(255,255,255,0.14)',
  actFill: 'rgba(255,255,255,0.04)',
  chipOn: 'rgba(255,255,255,0.9)',
  menuBg: '#202026',
  menuHair: 'rgba(255,255,255,0.1)',
  hair: 'rgba(255,255,255,0.06)',
  danger: '#FF6B6B',
} as const;

const GRADIENTS = [
  'linear-gradient(140deg,#5a3d1f,#a0703c)',
  'linear-gradient(140deg,#2c4a2e,#5f8a4f)',
  'linear-gradient(140deg,#1f3a5a,#3f6e9c)',
  'linear-gradient(140deg,#4a2c4a,#8a4f7f)',
  'linear-gradient(140deg,#4a3a1f,#8a7a3c)',
];
export function businessColour(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}
export function businessInitials(name: string): string {
  return getInitialsFromName(name);
}
/**
 * Short business name for the team and invite surfaces (TeamSummary,
 * TeamListSection, BusinessInvitePage): drop trailing words (and trailing
 * punctuation-only words like "&") while the name is over 14 characters; never
 * cut inside a word, never an ellipsis; null when even the first word is over
 * 14. Brief 184: the header's Post button no longer uses it.
 */
export function shortBusinessName(name: string): string | null {
  const words = name.trim().split(/\s+/);
  const punctOnly = (w: string) => !/[\p{L}\p{N}]/u.test(w);
  while (words.length > 1 && words.join(' ').length > 14) {
    words.pop();
    while (words.length > 1 && punctOnly(words[words.length - 1])) words.pop();
  }
  const result = words.join(' ');
  return result.length <= 14 ? result : null;
}

export const ROLE_LINE: Record<BusinessMembership['role'], string> = {
  owner: "You're the owner",
  admin: "You're an admin",
  editor: "You're an editor",
  analyst: "You're an analyst",
};

type Biz = BusinessMembership['business'];

function Logo({ business, size, radius, fontSize }: { business: Biz; size: number; radius: number; fontSize: number }) {
  return (
    <div
      data-business-logo=""
      className="shrink-0 overflow-hidden flex items-center justify-center"
      style={{
        width: size, height: size, borderRadius: radius,
        background: business.logo_url ? '#1a1a1f' : businessColour(business.id),
        border: size >= 60 ? `1px solid ${H.line}` : undefined,
        fontSize, fontWeight: 700, color: '#fff',
      }}
    >
      {business.logo_url
        ? <img src={business.logo_url} alt="" className="w-full h-full object-cover" />
        : businessInitials(business.name)}
    </div>
  );
}

/* ─────────────────────── switcher ─────────────────────── */

export function BusinessSwitcher({
  memberships, selectedId, onSelect, onAdd,
}: { memberships: BusinessMembership[]; selectedId: string | null; onSelect: (id: string) => void; onAdd: () => void }) {
  return (
    <div
      data-switcher=""
      className="flex no-scrollbar"
      style={{ gap: 8, padding: '10px 16px 4px', overflowX: 'auto', flexWrap: 'nowrap' }}
    >
      {memberships.map((m) => {
        const on = m.business.id === selectedId;
        return (
          <button
            key={m.business.id}
            type="button"
            data-chip={m.business.id}
            aria-pressed={on}
            onClick={() => onSelect(m.business.id)}
            className="flex items-center shrink-0"
            style={{
              gap: 7, height: 36, padding: '0 12px 0 5px', borderRadius: 18,
              border: `1px solid ${on ? H.chipOn : H.line}`, background: 'transparent',
              color: on ? H.ink : H.mute, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
            }}
          >
            <Logo business={m.business} size={26} radius={9} fontSize={10} />
            {m.business.name}
          </button>
        );
      })}
      <button
        type="button"
        data-chip-add=""
        onClick={onAdd}
        className="flex items-center shrink-0"
        style={{
          gap: 4, height: 36, padding: '0 12px', borderRadius: 18, border: `1px solid ${H.line}`,
          background: 'transparent', color: H.mute, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
        }}
      >
        <Plus style={{ width: 16, height: 16 }} strokeWidth={1.9} />
        Add
      </button>
    </div>
  );
}

/* ─────────────────────── header ─────────────────────── */

export function BusinessHomeHeader({
  membership, userId, onRequestDelete,
}: { membership: BusinessMembership; userId: string; onRequestDelete: (input: { id: string; name: string }) => void }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { business, role } = membership;
  const canManage = role === 'owner' || role === 'admin';
  const canPost = role !== 'analyst';
  const loc = getCityCountry({ city: business.city, region: business.region, country: business.country, location: business.location });
  // CB72: Other is a placeholder, not part of the business identity.
  const category = business.category?.trim();
  const subline = [category && category !== 'Other' ? category : null, loc].filter(Boolean).join(' · ');
  const slugOrId = business.slug || business.id;
  // Brief 24B B6: a non-live club shows its status where the category sits.
  const listing = listingStatusOf(business);

  const btn: React.CSSProperties = {
    flex: 1, height: 44, borderRadius: 14, gap: 7, fontSize: 14, fontWeight: 700,
  };
  const menuItem: React.CSSProperties = { height: 44, padding: '0 14px', gap: 10, fontSize: 14, fontWeight: 600 };

  return (
    <div data-business-header="" data-role={role}>
      <div style={{ padding: '16px 16px 0' }}>
        <div className="flex items-center" style={{ gap: 14 }}>
          <Logo business={business} size={60} radius={18} fontSize={20} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center" style={{ gap: 7, fontSize: 22, fontWeight: 700, letterSpacing: '-0.025em', color: H.ink, lineHeight: 1.2 }}>
              <span className="truncate">{business.name}</span>
              {business.is_verified && <span data-verified-badge="" className="inline-flex shrink-0 self-center"><VerifiedBadge size="sm" /></span>}
            </div>
            {listing !== 'live'
              ? <div data-subline="" style={{ marginTop: 3, fontSize: 13, color: H.mute, display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}><ListingStatusLine status={listing} />{loc && <span className="truncate">· {loc}</span>}</div>
              : subline && <div data-subline="" style={{ marginTop: 3, fontSize: 13, color: H.mute }}>{subline}</div>}
            <div data-role-line="" style={{ marginTop: 2, fontSize: 12, color: H.dim }}>{ROLE_LINE[role]}</div>
          </div>
          {canManage && (
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="More options" data-header-menu="" className="self-start shrink-0 flex items-center justify-center" style={{ minWidth: 40, minHeight: 40, marginTop: -6, marginRight: -10, color: H.mute, background: 'transparent', border: 'none' }}>
                  <MoreHorizontal style={{ width: 16, height: 16 }} strokeWidth={1.9} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="p-0" style={{ width: 250, background: H.menuBg, border: `1px solid ${H.menuHair}`, borderRadius: 14, padding: '4px 0', boxShadow: '0 12px 30px rgba(0,0,0,.5)' }}>
                {listing === 'live' && <DropdownMenuItem
                  data-menu-item="share"
                  className="cursor-pointer rounded-none"
                  style={{ ...menuItem, color: H.ink }}
                  onClick={() => shareBusinessProfile({ businessId: business.id, name: business.name, url: businessProfileShareUrl(slugOrId), userId })}
                >
                  <Share style={{ width: 16, height: 16 }} strokeWidth={1.9} />Share profile
                </DropdownMenuItem>}
                {role === 'owner' && !isProtectedBusiness(business.id) && (
                  <DropdownMenuItem
                    data-menu-item="delete"
                    className="cursor-pointer rounded-none"
                    style={{ ...menuItem, color: H.danger, borderTop: `1px solid ${H.hair}` }}
                    onClick={() => {
                      // Close the menu before the hoisted dialog opens (Radix layer race).
                      setMenuOpen(false);
                      requestAnimationFrame(() => onRequestDelete({ id: business.id, name: business.name }));
                    }}
                  >
                    <Trash2 style={{ width: 16, height: 16 }} strokeWidth={1.9} />Delete business profile
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <div className="flex" style={{ marginTop: 14, gap: 8 }}>
          {canPost && listing === 'live' && (
            <button
              type="button"
              data-cta="post"
              onClick={() => usePostStudioStore.getState().openPostStudio({ actorType: 'business', actorId: business.id })}
              className="flex items-center justify-center min-w-0"
              style={{ ...btn, background: H.ink, color: H.onInk, border: 'none' }}
            >
              <Plus className="shrink-0" style={{ width: 16, height: 16 }} strokeWidth={1.9} />
              <span className="truncate">{t('business.header.postAsBusiness', { defaultValue: 'Post as business' })}</span>
            </button>
          )}
          <button
            type="button"
            data-cta="view"
            onClick={() => navigate(`/business/${slugOrId}`)}
            className="flex items-center justify-center min-w-0"
            style={{ ...btn, background: 'transparent', border: `1px solid ${H.btnHair}`, color: H.ink }}
          >
            <Eye className="shrink-0" style={{ width: 16, height: 16 }} strokeWidth={1.9} />
            <span className="truncate">View profile</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────── loading ─────────────────────── */

export function BusinessHomeHeaderSkeleton() {
  const sk = { background: 'rgba(255,255,255,0.06)', borderRadius: 8 } as const;
  return (
    <div data-business-header-skeleton="">
      <div className="flex" style={{ gap: 8, padding: '10px 16px 4px' }}>
        <Skeleton style={{ ...sk, width: 110, height: 36, borderRadius: 18 }} />
        <Skeleton style={{ ...sk, width: 70, height: 36, borderRadius: 18 }} />
      </div>
      <div style={{ padding: '16px 16px 0' }}>
        <div className="flex items-center" style={{ gap: 14 }}>
          <Skeleton style={{ ...sk, width: 60, height: 60, borderRadius: 18 }} />
          <div style={{ flex: 1 }}>
            <Skeleton style={{ ...sk, width: '58%', height: 22 }} />
            <Skeleton style={{ ...sk, width: '76%', height: 13, marginTop: 8 }} />
            <Skeleton style={{ ...sk, width: '46%', height: 12, marginTop: 6 }} />
          </div>
        </div>
        <div className="flex" style={{ marginTop: 14, gap: 8 }}>
          <Skeleton style={{ ...sk, flex: 1, height: 44, borderRadius: 14 }} />
          <Skeleton style={{ ...sk, flex: 1, height: 44, borderRadius: 14 }} />
        </div>
      </div>
    </div>
  );
}
