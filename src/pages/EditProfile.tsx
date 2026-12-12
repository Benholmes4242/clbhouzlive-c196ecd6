/** Canonical Edit profile. Auth, back and the ?tab= param are owned here;
 * Brief 167: one status owner for every save on the Profile tab. A floating
 * pill shows Saving, then Saved for 1.5 seconds and fades; a failed save shows
 * a bar naming what did not save, with Try again, until any save succeeds.
 * Privacy choices live in the Your golf rows and sheets; Settings is untouched.
 * photos save one field at once
 * through useProfileSave's opt-in photoField partial. EP2 adds the You group,
 * whose sheets save their own columns through the profileFields partial.
 * EP3 golf patches share that saved/retry line without touching visibility. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Check, ChevronLeft } from 'lucide-react';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useProfileData } from '@/hooks/useProfileData';
import { useProfileForm } from '@/hooks/useProfileForm';
import { useProfileSave } from '@/hooks/useProfileSave';
import { useWhsConnection } from '@/lib/whs/hooks';
import { useOwnHandicapState } from '@/lib/whs/useOwnHandicapState';
import { resolveDisplayHandicap } from '@/lib/handicap/resolveHandicap';
import { formatHcp, parseHcpFormString } from '@/lib/formatHcp';
import { SettingsTabContent } from '@/components/settings/SettingsTabContent';
import { EditProfileCard, type PhotoKind, type PhotoActions } from '@/features/edit-profile/EditProfileCard';
import { EditProfileYou, type YouFields, type YouPatch, type YouActions } from '@/features/edit-profile/EditProfileYou';
import { EditProfileType } from '@/features/edit-profile/EditProfileType';
import { EditProfilePro } from '@/features/edit-profile/EditProfilePro';
import { toast } from '@/lib/toast';
import { EditProfileGolf, type GolfFields, type GolfPatch, type GolfActions } from '@/features/edit-profile/EditProfileGolf';
import { EditProfileLinksPrivacy, type LinksPrivacyFields, type LinksPrivacyPatch } from '@/features/edit-profile/EditProfileLinksPrivacy';
import { EditProfileCompletion } from '@/features/edit-profile/EditProfileCompletion';
import { arrivalAction, savedThing, type CompletionAction } from '@/features/edit-profile/completionRules';
import '@/features/business-create/business-create.css';
import '@/features/edit-profile/edit-profile.css';
import '@/features/edit-profile/edit-profile-167.css';

type TabId = 'profile' | 'settings';
type PillState = 'idle' | 'saving' | 'saved' | 'leaving';
const SAVED_MS = 1500;
const FADE_MS = 200;

export default function EditProfile() {
  const navigate = useNavigate();
  const { user } = useSupabaseSession();
  const ownHandicap = useOwnHandicapState(user?.id);
  const { profile: raw, loading, isError, refetch } = useProfileData();
  const profile = raw as Record<string, any> | null | undefined;
  const { form } = useProfileForm(profile as any, loading);
  const { save } = useProfileSave(user?.id ?? '');
  const { data: whs, isLoading: whsLoading, isError: whsError } = useWhsConnection(user?.id);
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState<TabId>(searchParams.get('tab') === 'settings' ? 'settings' : 'profile');
  const [pill, setPill] = useState<PillState>('idle');
  const [failed, setFailed] = useState<{ thing: string; retry: () => void } | null>(null);
  const running = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => clearTimers(), []);

  const photos = useRef<PhotoActions>(null);
  const youActions = useRef<YouActions>(null);
  const golfActions = useRef<GolfActions>(null);
  const consumedArrival = useRef(false);
  useEffect(() => {
    if (loading || !profile || consumedArrival.current || tab !== 'profile') return;
    consumedArrival.current = true;
    const action = arrivalAction(searchParams.get('src'));
    if (action === 'username') youActions.current?.open(action);
    if (action === 'homeClub') golfActions.current?.open(action);
    if (action === 'cover') photos.current?.open('cover');
  }, [loading, profile, searchParams, tab]);
  const openCompletion = (action: CompletionAction) => {
    if (action === 'avatar' || action === 'cover') photos.current?.open(action);
    else if (action === 'bio') youActions.current?.open(action);
    else golfActions.current?.open(action);
  };

  const onTab = (t: TabId) => {
    setTab(t);
    const next = new URLSearchParams(searchParams);
    if (t === 'profile') next.delete('tab'); else next.set('tab', t);
    setSearchParams(next, { replace: true });
  };

  const [usernameNow, setUsernameNow] = useState<{ username: string; at: string } | null>(null);
  const [youNow, setYouNow] = useState<YouPatch>({});
  const [golfNow, setGolfNow] = useState<GolfPatch>({});
  const [linksPrivacyNow, setLinksPrivacyNow] = useState<LinksPrivacyPatch>({});
  const [creatorNow, setCreatorNow] = useState<boolean | null>(null);

  /** Every save on this tab runs through here, so the pill and the bar have one owner. */
  const track = useCallback((thing: string, job: () => Promise<boolean>, onOk?: () => void) => {
    const run = async (): Promise<boolean> => {
      clearTimers(); running.current += 1; setPill('saving');
      let ok = false;
      try { ok = (await job()) === true; } catch { ok = false; }
      running.current -= 1;
      if (ok) { setFailed(null); onOk?.(); } else setFailed({ thing, retry: () => { void run(); } });
      if (running.current === 0) {
        if (ok) {
          setPill('saved');
          timers.current = [setTimeout(() => setPill('leaving'), SAVED_MS), setTimeout(() => setPill('idle'), SAVED_MS + FADE_MS)];
        } else setPill('idle');
      }
      return ok;
    };
    return run();
  }, []);
  const runSave = (next: typeof form, opts: Parameters<typeof save>[1], onOk?: () => void) => track(savedThing(opts), async () => (await save(next, opts)) === true, onOk);

  const savePhoto = (kind: PhotoKind, file: File | null) => {
    const next = kind === 'avatar'
      ? { ...form, profilePhotoBlob: file, profilePhotoUrl: file ? form.profilePhotoUrl : null }
      : { ...form, headerPhotoBlob: file, headerPhotoUrl: file ? form.headerPhotoUrl : null };
    void runSave(next, { photoField: kind === 'avatar' ? 'profile' : 'header' });
  };

  const saveYou = (fields: YouFields, patch: YouPatch) =>
    runSave({ ...form, ...youNow, ...patch } as typeof form, { profileFields: fields }, () => setYouNow(v => ({ ...v, ...patch })));
  const saveGolf = (fields: GolfFields, patch: GolfPatch) =>
    runSave({ ...form, ...golfNow, ...patch }, { profileFields: fields, hasWhsConnection: !!whs }, () => setGolfNow(v => ({ ...v, ...patch })));
  const saveLinksPrivacy = (fields: LinksPrivacyFields, patch: LinksPrivacyPatch) =>
    runSave({ ...form, ...linksPrivacyNow, ...patch }, { profileFields: fields }, () => setLinksPrivacyNow(v => ({ ...v, ...patch })));

  const saveCreator = (on: boolean) => runSave({ ...form, isCreator: on }, { profileFields: 'creator' }, () => { setCreatorNow(on); if (!on) toast('Back to a standard profile'); });

  const frame = (body: React.ReactNode, status: React.ReactNode = null) => (
    <div className="ep-shell" data-testid="ep-page">
      <header className="ep-head">
        <button type="button" className="ep-back" aria-label="Back" onClick={() => navigate(-1)}><ChevronLeft size={20} strokeWidth={2} /></button>
        <div className="ep-title">Edit profile</div>
      </header>
      <div className="ep-tabs" role="tablist">
        {(['profile', 'settings'] as TabId[]).map(t => (
          <button key={t} type="button" role="tab" className="ep-tab" aria-selected={tab === t} onClick={() => onTab(t)}>{t === 'profile' ? 'Profile' : 'Settings'}</button>
        ))}
      </div>
      {tab === 'settings' ? <main className="ep-body" data-ep-settings=""><SettingsTabContent /></main> : <>{status}<main className="ep-body" data-ep-profile="">{body}</main></>}
    </div>
  );
  // §10: static blocks in the page's own shapes while the profile first loads.
  if (loading && !profile) return frame(<div data-testid="ep-loading" aria-busy="true">
    <div className="ep7-sk" style={{ height: 150, borderRadius: 20 }} />
    <div style={{ display: 'flex', gap: 12, marginTop: -30, paddingLeft: 14 }}><div className="ep7-sk" style={{ width: 76, height: 76, borderRadius: 24, background: '#1c1c21' }} /></div>
    <div className="ep7-sk" style={{ width: '62%', height: 20, marginTop: 14 }} />
    <div className="ep7-sk" style={{ width: '40%', height: 13, marginTop: 9 }} />
    <div className="ep7-sk" style={{ width: '22%', height: 11, marginTop: 30 }} />
    <div className="ep7-sk" style={{ height: 262, borderRadius: 18, marginTop: 10 }} />
  </div>);
  if (isError && !profile) return frame(<div className="ep7-loaderr" data-testid="ep-load-error">
    <b>Couldn't load your profile.</b>
    <p>Check your connection and try again.</p>
    <button type="button" className="ep7-gbtn" onClick={() => void refetch()}>Try again</button>
  </div>);

  const resolved = resolveDisplayHandicap({
    egHandicapIndex: profile?.eg_handicap_index ?? null,
    manualHandicapIndex: golfNow.handicapIndex !== undefined ? parseHcpFormString(golfNow.handicapIndex) : profile?.manual_handicap_index ?? null,
    hasWhsConnection: !!whs,
  });
  const you = {
    firstName: youNow.firstName ?? profile?.first_name ?? '',
    lastName: youNow.lastName ?? profile?.last_name ?? '',
    displayName: youNow.displayName ?? profile?.display_name ?? '',
    bio: youNow.bio ?? profile?.bio ?? '',
    city: youNow.city ?? profile?.city ?? '',
    country: youNow.country ?? profile?.country ?? '',
    gender: youNow.gender ?? profile?.gender ?? '',
  };
  const name = you.displayName || `${you.firstName} ${you.lastName}`.trim();
  const username = usernameNow?.username ?? profile?.username ?? '';

  const pillShown = pill !== 'idle';
  const status = pillShown ? <div className="ep7-statwrap"><div className="ep7-stat" role="status" data-testid="ep-saved" data-state={pill === 'saving' ? 'saving' : 'saved'} data-leaving={pill === 'leaving'}>
    {pill === 'saving' ? <><span className="ep7-spin" aria-hidden="true" />Saving…</> : <><Check size={13} strokeWidth={3} aria-hidden="true" />Saved</>}
  </div></div> : null;
  return frame(<>
    {failed && <div className="ep7-errbar" role="alert" data-testid={pillShown ? undefined : 'ep-saved'} data-state="error">
      <AlertCircle size={15} aria-hidden="true" /><span>Couldn't save your {failed.thing}.</span><button type="button" onClick={() => failed.retry()}>Try again</button>
    </div>}
    {profile && <EditProfileCard
      ref={photos}
      name={name}
      username={username}
      city={you.city}
      coverUrl={profile.header_photo_url ?? null}
      avatarUrl={profile.profile_photo_url ?? null}
      indexLabel={ownHandicap.settled && !ownHandicap.noHandicap && resolved.value != null ? formatHcp(resolved.value) : null}
      isPro={ownHandicap.settled && !!ownHandicap.pro}
      homeClub={(golfNow.homeClubName ?? profile.home_club)?.trim() || null}
      onSavePhoto={savePhoto}
      onViewProfile={() => { if (username) navigate(`/profile/${username}`); }}
    />}
    {profile && <EditProfileCompletion userId={user?.id ?? ''} inputs={{ avatar: profile.profile_photo_url, cover: profile.header_photo_url, bio: you.bio, homeClub: !!(golfNow.primaryClubId ?? profile.primary_club_id) || !!(golfNow.homeClubName ?? profile.home_club)?.trim(), pro: ownHandicap.noHandicap, handicap: ownHandicap.noHandicap ? null : resolved.value, linked: !!whs }} loading={loading || !ownHandicap.settled || !!whsLoading || !!whsError} onAction={openCompletion} />}
    {profile && <EditProfileYou
      ref={youActions}
      userId={user?.id ?? ''}
      {...you}
      displayName={name}
      username={username}
      usernameChangedAt={usernameNow?.at ?? profile.username_changed_at ?? null}
      onSave={saveYou}
      onUsernameChanged={(u, at) => setUsernameNow({ username: u, at })}
    />}
    {/* Brief 167b §1: one card for both Profile type rows; the two components render rows only. */}
    {profile && <>
      <div className="ep-group ep7-eb">Profile type</div>
      <div className="ep-rows ep7-rows" data-testid="ep-profile-type-card">
        <EditProfileType isCreator={creatorNow ?? profile.is_creator ?? false} onSave={saveCreator} />
        <EditProfilePro userId={user?.id ?? ''} />
      </div>
    </>}
    {profile && ownHandicap.settled && <EditProfileGolf isPro={ownHandicap.noHandicap} ref={golfActions} userId={user?.id ?? ''} form={{ ...form, ...golfNow }} egHandicapIndex={profile.eg_handicap_index ?? null} manualHandicapIndex={golfNow.handicapIndex !== undefined ? parseHcpFormString(golfNow.handicapIndex) : profile.manual_handicap_index ?? null} connection={whs} handicapVisibility={profile.handicap_visibility === 'friends' || profile.handicap_visibility === 'private' ? profile.handicap_visibility : 'public'} onSave={saveGolf} onTrack={track} />}
    {profile && <EditProfileLinksPrivacy userId={user?.id ?? ''} form={{ ...form, ...linksPrivacyNow }} onSave={saveLinksPrivacy} onOpenSettings={() => onTab('settings')} />}
  </>, status);
}
