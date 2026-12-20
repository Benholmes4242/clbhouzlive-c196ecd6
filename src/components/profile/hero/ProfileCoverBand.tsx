/** Brief 98 — personal cover mechanics unchanged; only the content on the band. */
import React from 'react';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { useVerifiedMembers } from '@/features/pro-verification/useVerifiedMembers';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import '@/features/creator/profile-creator.css';
import { MoreHorizontal } from 'lucide-react';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { INVERTED_CONTROL_SURFACE } from '@/lib/tokens/surfaces';
import { heroBandSpacing, HERO_BAND_ATTR } from '@/lib/heroHeights';
import { PhotoBandFade } from '@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandMaterial';
import { FallbackCover } from './FallbackCover';
import { fullViewportWidth, sizedImageSrc } from '@/utils/imageSrc';
import '@/styles/tour-overview-hybrid.css';
import '../overview/profile98.css';

export const BAND_CONTROL_BORDER = 'rgba(255,255,255,0.22)';
export const BAND_CONTROL_GROUND = 'rgba(10,14,10,0.40)';

export const BandPill = React.forwardRef<
  HTMLButtonElement,
  { label: React.ReactNode; onClick?: () => void; disabled?: boolean; solid?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ label, onClick, disabled, solid, style, ...rest }, ref) => (
  <button ref={ref} type="button" onClick={onClick} disabled={disabled} {...rest} style={{
    height: 32, padding: '0 14px', borderRadius: 999,
    border: `1px solid ${solid ? INVERTED_CONTROL_SURFACE : BAND_CONTROL_BORDER}`,
    background: solid ? INVERTED_CONTROL_SURFACE : BAND_CONTROL_GROUND,
    color: solid ? A.CANVAS : '#FFFFFF', display: 'inline-flex', alignItems: 'center',
    fontFamily: 'inherit', fontSize: 10, fontWeight: 700, letterSpacing: '0.14em',
    textTransform: 'uppercase', whiteSpace: 'nowrap', cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.6 : 1, ...style,
  }}>{label}</button>
));
BandPill.displayName = 'BandPill';

export const BandDots = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ style, ...rest }, ref) => (
    <button ref={ref} type="button" aria-label="More options" {...rest} style={{
      width: 32, height: 32, flexShrink: 0, borderRadius: 999,
      border: `1px solid ${BAND_CONTROL_BORDER}`, background: BAND_CONTROL_GROUND,
      color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', padding: 0, ...style,
    }}><MoreHorizontal size={15} strokeWidth={2.25} color="currentColor" /></button>
  ),
);
BandDots.displayName = 'BandDots';

interface Props {
  coverUrl: string | null;
  avatar: React.ReactNode;
  onAvatarTap?: () => void;
  displayName: string;
  nameRef?: React.Ref<HTMLHeadingElement>;
  isCreator?: boolean;
  isPro?: boolean;
  isAmateur?: boolean;
  badgeUserId?: string;
  /** Brief 110: explicit business verification bypasses the personal tick lookup. */
  verified?: boolean;
  /** Text, or a node when part of the line is a link (Brief 215: a pro's club). */
  subline: React.ReactNode;
  afterSubline?: React.ReactNode;
  onAddHomeClub?: () => void;
  addHomeClubLabel?: string;
  onAddCover?: () => void;
  addCoverLabel?: string;
  action?: React.ReactNode;
  socialLine?: React.ReactNode;
  /** Brief 227: the status line, last in the name block. The caller owns its read. */
  statusLine?: React.ReactNode;
  glass?: React.ReactNode;
}

function TickedName({ name }: { name: string }) {
  const trimmed = name.trimEnd();
  const at = Math.max(trimmed.lastIndexOf(' '), trimmed.lastIndexOf('-'));
  const head = at >= 0 ? trimmed.slice(0, at + 1) : '';
  const tail = at >= 0 ? trimmed.slice(at + 1) : trimmed;
  return <>{head}<span style={{ whiteSpace: 'nowrap' }}>{tail}<span className="identity-badges verified-name-tick" data-testid="identity-verified-tick"><VerifiedBadge size="lg" placement="avatar-corner" className="member-verified-tick" /></span></span></>;
}

export const ProfileCoverBand: React.FC<Props> = ({
  coverUrl, avatar, onAvatarTap, displayName, nameRef, isCreator = false,
  isPro = false, isAmateur = false, badgeUserId, verified, subline, onAddHomeClub,
  addHomeClubLabel, socialLine, statusLine, glass,
}) => {
  const [broken, setBroken] = React.useState(false);
  React.useEffect(() => setBroken(false), [coverUrl]);
  const { members: verifiedMembers } = useVerifiedMembers(verified === undefined ? [badgeUserId] : []);
  const showTick = verified !== undefined ? verified : !isPro && !isAmateur && !!badgeUserId && verifiedMembers.has(badgeUserId);
  const showCover = !!coverUrl && !broken;

  return (
    <section className="pf98" {...HERO_BAND_ATTR} style={{
      position: 'relative', ...heroBandSpacing(),
      overflow: 'hidden', background: A.CANVAS, fontFamily: 'inherit', isolation: 'isolate',
    }}>
      <div aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        {showCover ? (
          <img src={sizedImageSrc(coverUrl as string, fullViewportWidth())} alt="" decoding="async" fetchPriority="high"
            data-cover-img="" onError={() => setBroken(true)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
        ) : <FallbackCover />}
        <PhotoBandFade />
      </div>

      <div className="pf98-cover-content" style={{ position: 'relative', zIndex: 1 }}>
        <div className="ov48-kicker">
          {subline ? <span>{subline}</span> : onAddHomeClub ? (
            <button type="button" className="pf98-add-home" onClick={onAddHomeClub}>{addHomeClubLabel}</button>
          ) : null}
        </div>
        <div className="pf98-identity">
          <button type="button" onClick={onAvatarTap} disabled={!onAvatarTap} aria-label={displayName} className="pf98-avatar">
            {avatar}
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className={isPro || isAmateur ? 'pro-identity-row' : isCreator ? 'profile-creator-identity' : undefined}>
              <h1 ref={nameRef} className="pf98-name">{showTick ? <TickedName name={displayName} /> : displayName}</h1>
              {(isPro || isAmateur) && <span className="identity-badges">
                {isPro && <ProLabel size="large" userId={badgeUserId} name={displayName} surface="profile" hideProfileButton />}
                {isAmateur && !isPro && <ProLabel size="large" kind="am" userId={badgeUserId} name={displayName} surface="profile" hideProfileButton />}
              </span>}
            </div>
            {socialLine}
            {statusLine}
          </div>
        </div>
        {glass}
      </div>
    </section>
  );
};

export default ProfileCoverBand;
