import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
} from 'lucide-react';
import { useInviteSheet } from '@/hooks/useInviteSheet';
import { useHasBusinesses } from '@/hooks/useMyBusinesses';
import { useWhsConnection } from '@/lib/whs/hooks';
import { SettingsHandicapCard } from './SettingsHandicapCard';
import { SettingsWagrCard } from '@/features/amateur-ranking/SettingsWagrCard';
import { SettingsTourResultsCard } from '@/features/pro-verification/SettingsTourResultsCard';
import { wagrCardVisible, tourResultsVisible } from '@/features/amateur-ranking/wagrSettingsRules';
import { useMyProStatus } from '@/features/pro-verification/useMyProStatus';
import { SettingsPrivacyCard } from './SettingsPrivacyCard';
import { SettingsProfileListingsCard } from '@/features/business/profilePeople/SettingsProfileListingsCard';
import { SettingsNotificationsCard } from './SettingsNotificationsCard';
import { SettingsYourData } from './SettingsYourData';
import { maskEmail } from './maskEmail';

import { useProfileData } from '@/hooks/useProfileData';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { usePrivacySettings } from '@/hooks/usePrivacySettings';
import { useTranslation } from 'react-i18next';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useDeleteAccount } from '@/hooks/useDeleteAccount';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/lib/toast';
import type { VisibilityLevel } from '@/hooks/usePrivacySettings';
import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
import { Button } from '@/components/ui/button';
import { useMyRequestsList } from '@/hooks/useMyRequests';
import DeleteAccountConfirmSheet from '@/components/manage/overlays/DeleteAccountConfirmSheet';
import { useLogout } from '@/hooks/useLogout';
// Brief 169: the base rules load first so the scoped Settings rules follow them.
import '@/features/business-create/business-create.css';
import '@/features/edit-profile/edit-profile.css';
import '@/features/edit-profile/edit-profile-167.css';
import './settings-169.css';




/**
 * Settings content for the Manage Profile -> Settings tab.
 * Rows navigate to /manage/* sub-pages (Phase 3). Destructive confirms stay
 * as overlays. ST1 Account/Help/end rows reuse the editor grammar; deferred
 * ST4 Notifications/Friends reuse existing push and invite actions. ST3 Privacy reuses the
 * canonical setters; Profile alone edits handicap visibility. Request visibility
 * comes only from a settled, successful useMyRequestsList read, including errors
 * with stale data. Shared settings/ui remains unchanged for other consumers.
 * Handicap-card mounting waits only for full pro status, never chip/trend
 * settlement; SettingsHandicapCard owns connectionReady and figure readiness.
 * Brief 169: the body carries data-ep-settings, which scopes settings-169.css;
 * sign out and the business warning are BizcSheets with Brief 167's sheet look.
 */
type SettingsProfileRow = {
  id?: string;
  username?: string | null;
  is_public?: boolean | null;
  handicap_visibility?: VisibilityLevel | null;
  leaderboard_visibility?: VisibilityLevel | null;
  top100_visibility?: VisibilityLevel | null;
  auto_post_rounds?: boolean | null;
  hide_handicap_chip?: boolean | null;
  eg_handicap_index?: number | null;
  manual_handicap_index?: number | null;
  display_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  profile_photo_url?: string | null;
} | null | undefined;

interface WindowWithMedian extends Window {
  median?: {
    onesignal?: { logout?: () => void };
    deviceInfo?: () => Promise<{ appVersion?: unknown } | null | undefined>;
  };
}

export function SettingsTabContent() {
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const { user, loading: sessionLoading } = useSupabaseSession();
  const { profile: profileRaw, loading, error: profileError } = useProfileData();
  const profile = profileRaw as SettingsProfileRow;
  const { count } = useHasBusinesses(user?.id);
  const requests = useMyRequestsList();
  const proStatus = useMyProStatus(user?.id);
  const { openInviteSheet } = useInviteSheet();

  // Brief 168: the version comes from the app itself or is not shown.
  const [appVersion, setAppVersion] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const median = (window as WindowWithMedian).median;
        if (typeof median?.deviceInfo !== 'function') return;
        const info = await median.deviceInfo();
        const v = info?.appVersion;
        if (live && typeof v === 'string' && v.trim()) setAppVersion(v.trim());
      } catch {
        /* no version */
      }
    })();
    return () => { live = false; };
  }, []);

  const privacy = usePrivacySettings(
    user?.id,
    !!profile?.is_public,
    (profile?.handicap_visibility ?? 'public') as VisibilityLevel,
    (profile?.leaderboard_visibility ?? 'public') as VisibilityLevel,
    profile?.auto_post_rounds ?? true,
    (profile?.top100_visibility ?? 'public') as VisibilityLevel,
  );

  const handleToggleAutoPostRounds = (enabled: boolean) => {
    analyticsEvents.track('settings_auto_post_rounds_toggled', { enabled });
    void privacy.toggleAutoPostRounds(enabled);
  };

  const deleteAccount = useDeleteAccount(user?.id);
  const { data: whsConnection, isFetched: connectionFetched, isError: connectionError } = useWhsConnection(user?.id);

  const { logout } = useLogout();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const queryClient = useQueryClient();
  const hideHandicapChip = !!profile?.hide_handicap_chip;
  const [chipUpdating, setChipUpdating] = useState(false);
  const handleToggleHandicapChip = async (nextChecked: boolean) => {
    if (!user?.id || chipUpdating) return;
    const nextHidden = !nextChecked; // toggle shows chip when ON
    setChipUpdating(true);
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ hide_handicap_chip: nextHidden })
        .eq('id', user.id)
        .select('id');
      if (error) throw error;
      if (!data || data.length === 0) throw new Error('no rows updated');
      queryClient.invalidateQueries({ queryKey: ['user-profile', user.id] });
      queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
    } catch (e) {
      console.error('[settings] hide_handicap_chip update failed', e);
      toast.error('Could not update. Please try again.');
    } finally {
      setChipUpdating(false);
    }
  };

  const handleConfirmSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      (window as WindowWithMedian).median?.onesignal?.logout?.();
    } catch (e) {
      void e;
    }
    try {
      await logout();
    } catch {
      setSigningOut(false);
      setSignOutOpen(false);
    }
  };


  // Brief 169 §1: static blocks in the tab's own shapes, no spinner.
  if (sessionLoading || loading || !profile) return (
    <div className="ep-settings s9" data-ep-settings="" data-testid="settings-loading" aria-busy="true">
      <div className="ep7-sk" style={{ width: '30%', height: 11, margin: '12px 2px 10px' }} />
      <div className="ep7-sk" style={{ height: 232, borderRadius: 18 }} />
      <div className="ep7-sk" style={{ width: '22%', height: 11, margin: '26px 2px 10px' }} />
      <div className="ep7-sk" style={{ height: 300, borderRadius: 18 }} />
    </div>
  );


  const requestRows = !requests.isLoading && !requests.isError && !requests.error ? requests.data : undefined;
  const openCount = requestRows?.filter(r => r.status === 'open' || r.status === 'in_progress').length ?? 0;
  const row = (label: string, path: string, value?: string, placeholder = false) => (
    <Button variant="ghost" className="ep-row" onClick={() => navigate(path)}>
      <span className="ep-row-label">{label}</span>
      <span className={`ep-row-value${placeholder ? ' ph' : ''}`}>{value}</span>
      <ChevronRight size={16} strokeWidth={2.4} className="ep-row-chev" aria-hidden="true" />
    </Button>
  );

  return (
    <>
      <div className="ep-settings s9" data-ep-settings="">
        <div className="ep-group ep7-eb">Your handicap</div>
        {!proStatus.unknown && <SettingsHandicapCard pro={proStatus.verified && proStatus.kind ? {kind:proStatus.kind} : proStatus.pending ? {kind:proStatus.kind ?? 'tour_pro',pending:true} : null} userId={user?.id} connection={whsConnection} connectionReady={!!connectionFetched && !connectionError}
          profileError={!!profileError} egHandicapIndex={profile.eg_handicap_index} manualHandicapIndex={profile.manual_handicap_index}
          checked={!hideHandicapChip} updating={chipUpdating} onToggle={handleToggleHandicapChip} onManage={() => navigate('/manage/handicap')} />}
        {user?.id && wagrCardVisible(proStatus) && <SettingsWagrCard userId={user.id} />}
        {user?.id && tourResultsVisible(proStatus) && <SettingsTourResultsCard userId={user.id} />}

        {/* Privacy */}
        <div className="ep-group ep7-eb">Privacy</div>
        <SettingsPrivacyCard noHandicap={proStatus.verified || proStatus.pending} userId={user?.id} privacy={privacy} onToggleRounds={handleToggleAutoPostRounds} onBlocked={() => navigate('/manage/blocked')} />
        <SettingsProfileListingsCard proKind={proStatus.verified ? proStatus.kind : null} />

        {/* Notifications */}
        <div className="ep-group ep7-eb">Notifications</div>
        <SettingsNotificationsCard userId={user?.id} onAlerts={() => navigate('/manage/notifications')} />

        <div className="ep-group ep7-eb">Account</div>
        <div className="ep-rows" data-testid="settings-account">
          {row('Email', '/manage/email', user?.email ? maskEmail(user.email) : undefined)}
          {row('Businesses', '/businesses/manage', count ? `${count} ${count === 1 ? 'profile' : 'profiles'}` : 'Set one up', !count)}
          {row('Verification', '/legal/business-verification', 'How it works')}
        </div>

        <SettingsYourData userId={user?.id} email={user?.email} connected={!!whsConnection && !!connectionFetched && !connectionError} />

        {/* Friends */}
        <div className="ep-group ep7-eb">Friends</div>
        <div className="st4-friends">
          <b>Golf's better with your circle.</b>
          <p>Bring your playing partners and their rounds sit next to yours.</p>
          <Button variant="ghost" className="st4-invite s9-glass" onClick={() => openInviteSheet('settings')}>Invite friends</Button>
        </div>

        <div className="ep-group ep7-eb">Help</div>
        <div className="ep-rows" data-testid="settings-help">
          {row('Help centre', '/manage/help')}
          {row('Contact us', '/manage/contact')}
          {!!requestRows?.length && row('Your requests', '/manage/requests', openCount ? `${openCount} open` : 'None open')}
          {row('Legal', '/manage/legal', 'Terms and privacy', true)}
        </div>

        <div className="ep-rows ep-settings-end">
          <Button variant="ghost" className="ep-row" onClick={() => setSignOutOpen(true)}><span className="ep-row-value">Sign out</span></Button>
          <Button variant="ghost" className="ep-row" onClick={deleteAccount.initiateDelete}><span className="ep-row-value ep-settings-delete">Delete account</span></Button>
        </div>
        <div className="ep-settings-version">{appVersion ? `clbhouz \u00B7 v${appVersion}` : 'clbhouz'}</div>
      </div>

      {/* Brief 169 §5: sign out is a sheet. Behaviour unchanged. */}
      {signOutOpen && <BizcSheet title="Sign out?" sub="You'll need your email, Apple or Google to get back in." testId="s9-signout-sheet" appearance="ep167" hideAction onDone={() => { if (!signingOut) setSignOutOpen(false); }}>
        <button type="button" className="ep7-wbtn" disabled={signingOut} onClick={() => void handleConfirmSignOut()}>{signingOut ? 'Signing out\u2026' : 'Sign out'}</button>
        <button type="button" className="ep7-cancel" disabled={signingOut} onClick={() => setSignOutOpen(false)}>Cancel</button>
      </BizcSheet>}

      {/* Brief 169 §6: the business warning is a sheet that leads to managing them. */}
      {deleteAccount.showBusinessWarning && <BizcSheet title="Transfer your businesses first" testId="s9-business-warning-sheet" appearance="ep167" hideAction onDone={() => deleteAccount.setShowBusinessWarning(false)}>
        <div className="ep7-tile" data-testid="s9-owned-businesses">
          {deleteAccount.ownedBusinessNames.map((name, i) => <div className="s9-name" key={`${i}:${name}`}>{name}</div>)}
        </div>
        <p className="ep7-note">You own these business profiles. Hand each one to another team member, then you can delete your account.</p>
        <button type="button" className="ep7-wbtn s9-btn" onClick={() => { deleteAccount.setShowBusinessWarning(false); navigate('/businesses/manage'); }}>Manage businesses</button>
        <button type="button" className="ep7-cancel" onClick={() => deleteAccount.setShowBusinessWarning(false)}>Not now</button>
      </BizcSheet>}

      {/* Delete-account confirm (Direction A overlay) */}
      <DeleteAccountConfirmSheet
        open={deleteAccount.showDeleteConfirm}
        onClose={() => deleteAccount.setShowDeleteConfirm(false)}
        onConfirm={deleteAccount.confirmDelete}
        confirmText={deleteAccount.deleteConfirmText}
        setConfirmText={deleteAccount.setDeleteConfirmText}
        isWorking={deleteAccount.isDeleting}
      />
    </>
  );
}

export default SettingsTabContent;
