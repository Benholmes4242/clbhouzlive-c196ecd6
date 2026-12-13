/** Edit-profile group ownership lives in the feature file headers.
 * EP3 owns only Edit profile golf presentation. Canonical handicap
 * resolution, home-club picker, coach sheets and AddCourseModal remain shared.
 * Golf saves are isolated: membership uses user_home_clubs, not an invented
 * additional_clubs profile column.
 * Brief 167: each privacy choice lives on its own row and in its own sheet.
 * Home club, Other clubs and Top 10 save their one visibility column through
 * the parent's partial save; Handicap keeps usePrivacySettings as its only
 * writer. The Home club row opens its sheet when a club or pending club
 * exists; the imperative open('homeClub') (arrival and completion) still goes
 * straight to the search, as before. */
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, Plus, X } from 'lucide-react';
import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
import { openHomeClubPicker } from '@/features/home-club/homeClubPickerStore';
import { useHomeClubStatus } from '@/features/home-club/useHomeClubStatus';
import { ClubTile } from '@/features/home-club/ClubTile';
import { YourCoachRow, type CoachRowActions } from '@/features/coach/CoachSheets';
import { AddCourseModal } from '@/components/profile/courses/AddCourseModal';
import { useUserTopTenCourses } from '@/hooks/useUserTopTenCourses';
import { usePrivacySettings, type VisibilityLevel } from '@/hooks/usePrivacySettings';
import { supabase } from '@/integrations/supabase/client';
import { resolveDisplayHandicap } from '@/lib/handicap/resolveHandicap';
import { formatHcp, formHcpFromDb } from '@/lib/formatHcp';
import { bodyNameForProvider } from '@/lib/whs/whsCountries';
import type { WhsConnection } from '@/lib/whs/types';
import type { ProfileFormData } from '@/components/profile/profile-wizard/types';
import { ownHandicapInput, syncLabel, validOwnHandicap } from './golfRules';
import { HANDICAP_VISIBILITY_OPTIONS, PROFILE_VISIBILITY_OPTIONS, handicapVisibilityLabel, profileVisibilityLabel } from './linkPrivacyRules';
import { PrivacyLine, WhoCanSee } from './privacyUi';

export type GolfVisibilityField = 'homeClubVisibility' | 'additionalClubsVisibility' | 'topTenVisibility';
export type GolfFields = 'handicap' | 'homeClub' | 'additionalClubs' | GolfVisibilityField;
export type GolfPatch = Partial<Pick<ProfileFormData, 'handicapIndex' | 'homeClubName' | 'primaryClubId' | 'additionalClubs' | GolfVisibilityField>>;
interface Props {
  isPro?: boolean;
  userId: string;
  form: ProfileFormData;
  egHandicapIndex: number | null;
  manualHandicapIndex: number | null;
  connection: WhsConnection | null | undefined;
  /** Stored handicap visibility; usePrivacySettings stays the only writer. */
  handicapVisibility?: VisibilityLevel;
  onSave: (fields: GolfFields, patch: GolfPatch) => Promise<boolean>;
  /** Routes a save this group owns (handicap visibility) through the page's status pill and bar. */
  onTrack?: (thing: string, job: () => Promise<boolean>) => Promise<boolean>;
}
type Sheet = 'handicap' | 'homeClub' | 'additionalClubs' | 'topTen' | 'topTenEdit' | null;

export interface GolfActions { open: (sheet: 'homeClub' | 'handicap' | 'topTen' | 'coach') => void }
export const EditProfileGolf = forwardRef<GolfActions, Props>(function EditProfileGolf(p, ref) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const home = useHomeClubStatus(p.userId);
  const { topTen } = useUserTopTenCourses(p.userId);
  const privacy = usePrivacySettings(p.userId || undefined, p.form.isPublic, p.handicapVisibility ?? 'public');
  const [sheet, setSheet] = useState<Sheet>(null);
  const coachRow = useRef<CoachRowActions>(null);
  useImperativeHandle(ref, () => ({ open: key => { if (key === 'handicap' && p.isPro) return; if (key === 'coach') coachRow.current?.open(); else if (key === 'homeClub') pick(false); else setSheet(key); } }));
  const [busy, setBusy] = useState(false);
  const [choosing, setChoosing] = useState<Partial<Record<GolfVisibilityField, string>>>({});
  const close = () => { if (!busy) setSheet(null); };
  const resolved = resolveDisplayHandicap({ egHandicapIndex: p.egHandicapIndex, manualHandicapIndex: p.manualHandicapIndex, hasWhsConnection: !!p.connection });
  const body = bodyNameForProvider(p.connection?.provider);
  const clubs = p.form.additionalClubs;
  const pending = !p.form.primaryClubId && home.state === 'pending' ? home.pendingName : null;
  const hasHome = !!pending || !!p.form.homeClubName;
  const save = async (fields: GolfFields, patch: GolfPatch) => {
    if (busy) return false;
    setBusy(true);
    try { return await p.onSave(fields, patch); } finally { setBusy(false); }
  };
  const visible = (key: GolfVisibilityField) => choosing[key] ?? p.form[key];
  const choose = async (key: GolfVisibilityField, value: ProfileFormData[GolfVisibilityField]) => {
    if (busy) return;
    setChoosing(v => ({ ...v, [key]: value }));
    try { await save(key, { [key]: value }); } finally { setChoosing(v => { const next = { ...v }; delete next[key]; return next; }); }
  };
  const chooseHandicap = (value: VisibilityLevel) => {
    const job = async () => (await privacy.setHandicapVisibilityLevel(value)) !== false;
    void (p.onTrack ? p.onTrack('privacy choice', job) : job());
  };
  const pick = (additional: boolean, back?: Sheet) => {
    // Brief 59 §2: one sheet at a time — the list unmounts before the search opens, and the search hands back to the list on close.
    if (additional || back) setSheet(null);
    const after = additional ? () => setSheet('additionalClubs') : back ? () => setSheet(back) : undefined;
    openHomeClubPicker({ keyboardSearch: true, appearance: 'editProfile', pendingName: additional ? null : pending, ...(additional ? { title: 'Add a club', mode: 'additional' as const } : {}), ...(after ? { onClose: after } : {}), onSelected: club => {
      if (additional) {
        if (club.id === p.form.primaryClubId || clubs.some(c => c.clubId === club.id || c.name === club.name)) return;
        void save('additionalClubs', { additionalClubs: [...clubs, { id: club.id, clubId: club.id, name: club.name }] });
      } else void save('homeClub', { homeClubName: club.name, primaryClubId: club.id });
    } });
  };
  const row = (key: string, label: string, value: React.ReactNode, prompt: boolean, onClick: () => void, privacyLine?: React.ReactNode) => (
    <button type="button" className={`ep-row ep7-row${privacyLine ? ' ep7-big' : ''}`} data-row={key} onClick={onClick}>
      <span className="ep-row-label ep7-l">{label}</span>
      <span className="ep7-v"><span className={`ep-row-value ep7-t${prompt ? ' ph' : ''}`} data-testid={`ep-golf-${key}`}>{value}</span>{privacyLine}</span>
      <ChevronRight size={16} className="ep-row-chev ep7-cv" aria-hidden="true" />
    </button>
  );
  const line = (key: GolfVisibilityField) => <PrivacyLine value={visible(key)} label={profileVisibilityLabel(visible(key))} testId={`ep-privacy-${key}`} />;
  const first = topTen.find(c => c.position === 1) ?? topTen[0];
  return <>
    <div className="ep-group ep7-eb">Your golf</div>
    <div className="ep-rows ep7-rows" data-testid="ep-golf">
      {p.isPro
        ? <div className="ep-row ep7-row" data-row="handicap-pro" data-inert="true"><span className="ep-row-label ep7-l">Handicap</span><span className="ep7-v"><span className="ep-row-value ep7-t" data-testid="ep-golf-handicap-pro">Not needed · PRO</span></span></div>
        : row('handicap', 'Handicap', resolved.value != null ? `${formatHcp(resolved.value)} · ${resolved.source === 'whs' ? body : 'Your own'}` : 'Connect or add your own', resolved.value == null, () => setSheet('handicap'), <PrivacyLine value={privacy.handicapVisibility} label={handicapVisibilityLabel(privacy.handicapVisibility)} testId="ep-privacy-handicap" />)}
      {row('homeClub', 'Home club', pending ? `${pending} · pending` : p.form.homeClubName || 'Add your home club', !hasHome, () => hasHome ? setSheet('homeClub') : pick(false), line('homeClubVisibility'))}
      {row('additionalClubs', 'Other clubs', clubs.length ? `${clubs[0]?.name}${clubs.length > 1 ? ` +${clubs.length - 1}` : ''}` : 'Add a club', !clubs.length, () => clubs.length ? setSheet('additionalClubs') : pick(true), line('additionalClubsVisibility'))}
      <YourCoachRow ref={coachRow} viewerId={p.userId} appearance="editProfile" />
      {row('topTen', 'Top 10', topTen.length ? `${topTen.length} of 10 chosen` : 'Pick your ten courses', !topTen.length, () => setSheet('topTen'), line('topTenVisibility'))}
    </div>
    {!p.isPro && sheet === 'handicap' && <HandicapSheet connected={!!p.connection} value={resolved.value} own={p.form.handicapIndex || formHcpFromDb(p.manualHandicapIndex)} body={body} syncedAt={p.connection?.last_synced_at ?? null} busy={busy} visibility={privacy.handicapVisibility} visibilityBusy={privacy.isUpdatingHandicapVisibility} onVisibility={chooseHandicap} onClose={close} onNavigate={path => { close(); navigate(path); }} onSave={async handicapIndex => { if (await save('handicap', { handicapIndex })) setSheet(null); }} />}
    {sheet === 'homeClub' && hasHome && <BizcSheet appearance="ep167" title="Home club" testId="ep-sheet-home" onDone={close} actionDisabled={busy}>
      <div className="ep7-tile"><ClubRow id={p.form.primaryClubId ?? undefined} name={pending ?? p.form.homeClubName} fallbackPlace={pending ? 'Pending' : ''}><button type="button" className="ep7-chg" disabled={busy} onClick={() => pick(false, 'homeClub')}>Change</button></ClubRow></div>
      <WhoCanSee options={PROFILE_VISIBILITY_OPTIONS} value={visible('homeClubVisibility')} disabled={busy} onChoose={v => void choose('homeClubVisibility', v)} />
      <p className="ep7-note">Followers &amp; Friends: golfers who follow you and your friends.</p>
    </BizcSheet>}
    {sheet === 'additionalClubs' && <BizcSheet appearance="ep167" title="Other clubs" testId="ep-sheet-additionalClubs" onDone={close} actionDisabled={busy}>
      <div className="ep7-tile">{clubs.map(c => <ClubRow key={c.id} id={c.clubId} name={c.name}><button type="button" className="ep7-x" aria-label={`Remove ${c.name}`} disabled={busy} onClick={() => void save('additionalClubs', { additionalClubs: clubs.filter(other => other.id !== c.id) })}><X size={15} /></button></ClubRow>)}
        <button type="button" className="ep7-lrow" disabled={busy} onClick={() => pick(true)}><span className="ep7-lrow-lb" data-add="true"><Plus size={16} aria-hidden="true" />Add a club</span></button>
      </div>
      <WhoCanSee options={PROFILE_VISIBILITY_OPTIONS} value={visible('additionalClubsVisibility')} disabled={busy} onChoose={v => void choose('additionalClubsVisibility', v)} />
    </BizcSheet>}
    {sheet === 'topTen' && <BizcSheet appearance="ep167" title="Top 10" testId="ep-sheet-topTen" onDone={close} actionDisabled={busy}>
      <div className="ep7-tile"><button type="button" className="ep7-lrow" data-tall="true" onClick={() => setSheet('topTenEdit')}><span className="ep7-lrow-lb">Edit your Top 10<small data-testid="ep-topTen-sub">{topTen.length ? `${topTen.length} of 10 chosen${first?.name ? ` · ${first.name} at number one` : ''}` : 'Pick your ten courses'}</small></span><ChevronRight size={16} aria-hidden="true" /></button></div>
      <WhoCanSee options={PROFILE_VISIBILITY_OPTIONS} value={visible('topTenVisibility')} disabled={busy} onChoose={v => void choose('topTenVisibility', v)} />
      <p className="ep7-note">Only a Top 10 everyone can see counts towards the clbhouz ten chart.</p>
    </BizcSheet>}
    {sheet === 'topTenEdit' && <AddCourseModal userId={p.userId} existingCourseIds={[]} initialTab="manage" onClose={() => { setSheet('topTen'); void qc.invalidateQueries({ queryKey: ['user-top-ten-courses', p.userId] }); }} />}
  </>;
});

function HandicapSheet(p: { connected: boolean; value: number | null; own: string; body: string; syncedAt: string | null; busy: boolean; visibility: VisibilityLevel; visibilityBusy: boolean; onVisibility: (value: VisibilityLevel) => void; onClose: () => void; onNavigate: (path: string) => void; onSave: (value: string) => Promise<void> }) {
  /* Brief 182 — the number keypad has no "+" key, so the sign is a switch. */
  const [plus, setPlus] = useState(p.own.startsWith('+'));
  const [digits, setDigits] = useState(p.own.replace(/^\+/, ''));
  const saved = (plus && digits ? '+' : '') + digits;
  const who = <WhoCanSee options={HANDICAP_VISIBILITY_OPTIONS} value={p.visibility} disabled={p.visibilityBusy} onChoose={p.onVisibility} />;
  return <BizcSheet appearance="ep167" title="Handicap" testId="ep-sheet-handicap" onDone={p.onClose} actionDisabled={p.busy || (!p.connected && !validOwnHandicap(saved))} onAction={p.connected || saved === p.own ? p.onClose : () => void p.onSave(saved)}>
    {p.connected ? <>
      <div className="ep7-tile ep7-index"><b className="ep7-big1">{p.value == null ? '—' : formatHcp(p.value)}</b><span>{p.body}{syncLabel(p.syncedAt) && ` · ${syncLabel(p.syncedAt)}`}</span></div>
      <div className="ep7-tile">{[['View full stats', '/handicap'], ['Manage connection', '/manage/handicap']].map(([label, path]) => <button key={path} type="button" className="ep7-lrow" onClick={() => p.onNavigate(path)}><span className="ep7-lrow-lb">{label}</span><ChevronRight size={16} aria-hidden="true" /></button>)}</div>
      {who}
    </> : <>
      <p className="ep7-lead">Connect your official handicap and every round comes in, hole by hole.</p>
      <button type="button" className="ep7-wbtn" onClick={() => p.onNavigate('/manage/handicap')}>Connect your handicap</button>
      <div className="ep7-tile ep7-fld" style={{ marginTop: 12 }}>
        <label style={{ display: 'block' }}><span className="ep7-lab">Or enter your own</span><span className="ep7-in">{plus && <span className="ep7-plus-sign" aria-hidden="true">+</span>}<input aria-label="Your own handicap" inputMode="decimal" value={digits} placeholder={plus ? 'e.g. 1.2' : 'e.g. 12.4'} onChange={e => { const raw = ownHandicapInput(e.target.value); if (raw.startsWith('+')) { setPlus(true); setDigits(raw.slice(1)); } else setDigits(raw); }} /></span></label>
        <div className="ep7-plus"><span><b>Plus handicap</b><small>Better than scratch</small></span><button type="button" role="switch" aria-checked={plus} aria-label="Plus handicap" className="bizc-switch" disabled={p.busy} onClick={() => setPlus(v => !v)}><i aria-hidden="true" /></button></div>
      </div>
      <p className="ep7-note">You can connect your official handicap from here any time.</p>
      {who}
    </>}
  </BizcSheet>;
}

function ClubRow({ id, name, fallbackPlace = '', children }: { id?: string; name: string; fallbackPlace?: string; children: React.ReactNode }) {
  const { data } = useQuery({ queryKey: ['ep-club-details', id], enabled: !!id, queryFn: async () => {
    if (!id) return null;
    const [club, course] = await Promise.all([
      supabase.from('golf_clubs').select('region, sub_country').eq('id', id).maybeSingle(),
      supabase.from('golf_courses').select('thumbnail_image').eq('club_id', id).not('thumbnail_image', 'is', null).order('id').limit(1),
    ]);
    return { place: [club.data?.region, club.data?.sub_country].filter(Boolean).join(', '), image: course.data?.[0]?.thumbnail_image };
  } });
  const place = data?.place || fallbackPlace;
  return <div className="ep7-club"><ClubTile name={name} image={data?.image} /><span className="ep7-club-lb"><b>{name}</b>{place && <small>{place}</small>}</span>{children}</div>;
}
