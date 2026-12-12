/** EP1 profile card plus the photo flows (1B–1D); Brief 167 §2 redraws the card
 * (150px cover band, camera or plus badge, View profile, PRO in place of the
 * index for a verified pro) and the change-or-remove sheet. Photos save one field
 * at a time through the parent's onSavePhoto; this file owns only the picker,
 * the crop source and the change-or-remove sheet. */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Camera, Eye, Plus, User } from 'lucide-react';
import { WelcomeCropper } from '@/features/onboarding/WelcomeCropper';
import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { AVATAR_CROP_ASPECT, PERSONAL_COVER_ASPECT } from '@/lib/tokens/coverAspect';
import { toast } from '@/lib/toast';

export type PhotoKind = 'cover' | 'avatar';
interface Props {
  name: string;
  username: string;
  city: string;
  coverUrl: string | null;
  avatarUrl: string | null;
  indexLabel: string | null;
  homeClub: string | null;
  /** Brief 167 §2: a verified pro shows the PRO label in place of the index chip. */
  isPro?: boolean;
  onSavePhoto: (kind: PhotoKind, file: File | null) => void;
  onViewProfile?: () => void;
}

export function identityLine(username: string, city: string) {
  const c = city.trim();
  return c ? `@${username} · ${c}` : `@${username}`;
}

export interface PhotoActions { open: (kind: PhotoKind) => void }
export const EditProfileCard = forwardRef<PhotoActions, Props>(function EditProfileCard({ name, username, city, coverUrl, avatarUrl, indexLabel, homeClub, isPro, onSavePhoto, onViewProfile }, ref) {
  const coverInput = useRef<HTMLInputElement>(null);
  const avatarInput = useRef<HTMLInputElement>(null);
  const [sheet, setSheet] = useState<PhotoKind | null>(null);
  const [crop, setCrop] = useState<{ kind: PhotoKind; url: string } | null>(null);
  useEffect(() => { const url = crop?.url; return () => { if (url) URL.revokeObjectURL(url); }; }, [crop?.url]);

  const pick = (kind: PhotoKind) => { setSheet(null); (kind === 'cover' ? coverInput : avatarInput).current?.click(); };
  const open = (kind: PhotoKind) => { if (kind === 'cover' ? coverUrl : avatarUrl) setSheet(kind); else pick(kind); };
  useImperativeHandle(ref, () => ({ open }));
  const picked = (kind: PhotoKind, input: HTMLInputElement) => {
    const file = input.files?.[0]; input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Choose a photo.'); return; }
    setCrop({ kind, url: URL.createObjectURL(file) });
  };

  return <>
    <div className="ep7-idc" data-testid="ep-card">
      <button type="button" className="ep7-cov" data-testid="ep-cover" data-empty={!coverUrl} aria-label={coverUrl ? 'Edit cover' : 'Add a cover photo'} onClick={() => open('cover')}>
        {coverUrl
          ? <><img src={coverUrl} alt="" /><span className="ep7-gchip" aria-hidden="true"><Camera size={14} strokeWidth={2} />Edit cover</span></>
          : <span className="ep7-addc" aria-hidden="true"><Camera size={15} strokeWidth={2} />Add a cover photo</span>}
      </button>
      <div className="ep7-idb">
        <div className="ep7-avrow">
          <button type="button" className="ep7-avw" aria-label={avatarUrl ? 'Change photo' : 'Add a photo'} data-testid="ep-avatar" onClick={() => open('avatar')}>
            <span className="ep7-av" data-empty={!avatarUrl} aria-hidden="true">{avatarUrl ? <img src={avatarUrl} alt="" /> : <User size={30} strokeWidth={1.6} />}</span>
            <span className="ep7-badge" data-testid="ep-avatar-badge" data-icon={avatarUrl ? 'camera' : 'plus'} aria-hidden="true">{avatarUrl ? <Camera size={13} strokeWidth={2.2} /> : <Plus size={13} strokeWidth={2.6} />}</span>
          </button>
          <button type="button" className="ep7-vp" data-testid="ep-view-profile" onClick={onViewProfile}><Eye size={14} strokeWidth={2} aria-hidden="true" />View profile</button>
        </div>
        <div className="ep7-nm" data-testid="ep-name">{name}</div>
        <div className="ep7-meta" data-testid="ep-line">{identityLine(username, city)}</div>
        {(isPro || indexLabel || homeClub) && <div className="ep7-chips">
          {isPro ? <ProLabel size="small" /> : indexLabel && <span className="ep7-chip" data-testid="ep-index-tag"><b>{indexLabel}</b> Index</span>}
          {homeClub && <span className="ep7-chip ep7-grow" data-testid="ep-club-tag">{homeClub}</span>}
        </div>}
      </div>
    </div>
    <input ref={coverInput} type="file" accept="image/*" hidden data-testid="ep-cover-picker" onChange={e => picked('cover', e.currentTarget)} />
    <input ref={avatarInput} type="file" accept="image/*" hidden data-testid="ep-avatar-picker" onChange={e => picked('avatar', e.currentTarget)} />
    {sheet && <BizcSheet appearance="ep167" title={sheet === 'cover' ? 'Cover photo' : 'Profile photo'} sub={sheet === 'cover' ? 'Shows square on your profile. A landscape photo works best; you crop it next.' : undefined} hideAction testId="ep-photo-actions" onDone={() => setSheet(null)}>
      <div className="ep7-tile">
        <button type="button" className="ep7-lrow" onClick={() => pick(sheet)}><span className="ep7-lrow-lb">Choose another photo</span></button>
        <button type="button" className="ep7-lrow" data-red="true" onClick={() => { const kind = sheet; setSheet(null); onSavePhoto(kind, null); }}><span className="ep7-lrow-lb">{sheet === 'cover' ? 'Remove cover photo' : 'Remove photo'}</span></button>
      </div>
      <button type="button" className="ep7-cancel" onClick={() => setSheet(null)}>Cancel</button>
    </BizcSheet>}
    {crop && <WelcomeCropper
      image={crop.url}
      aspect={crop.kind === 'cover' ? PERSONAL_COVER_ASPECT : AVATAR_CROP_ASPECT}
      frameShape={crop.kind === 'cover' ? 'square' : 'squircle'}
      subtitle={crop.kind === 'cover' ? 'The top of your profile' : 'This is how golfers will see you'}
      onCancel={() => setCrop(null)}
      onUse={(file) => { const kind = crop.kind; setCrop(null); onSavePhoto(kind, file); }}
    />}
  </>;
});
