import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/lib/toast';
import { useQueryClient } from '@tanstack/react-query';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { Skeleton } from '@/components/ui/skeleton';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { callDisconnectWhs, callDeleteWhsData } from '@/lib/whs/api';
import { PASSWORD_NOT_YET_REMOVED, passwordStillStored } from '@/components/profile/handicap/whs/connect/passwordRemovalCopy';
import { useWhsConnection, whsKeys } from '@/lib/whs/hooks';
import type { WhsConnection } from '@/lib/whs/types';
import { useOwnHandicapState } from '@/lib/whs/useOwnHandicapState';
import { ProHandicapNote } from '@/features/pro-verification/ProHandicapNote';

import { WhsConnectScreen } from '@/components/profile/handicap/whs/WhsConnectScreen';
import ManageScreen from '@/components/profile/handicap/whs/connect/ManageScreen';
import { CANVAS, SURFACE } from "@/components/profile/handicap/whs/connect/designTokens";
import { bodyNameForProvider } from '@/lib/whs/whsCountries';
import DisconnectConfirmSheet from '@/components/settings/sheets/DisconnectConfirmSheet';
import DeleteAllDataConfirmSheet from '@/components/settings/sheets/DeleteAllDataConfirmSheet';
import { useDeclineHandicapChip } from '@/lib/whs/useDeclineHandicapChip';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { handicapTabRoute } from '@/lib/handicap/handicapTabRoute';


export default function HandicapManagePage() {
  const { user, loading: sessionLoading } = useSupabaseSession();
  const userId = user?.id;
  const ownHandicap = useOwnHandicapState(userId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: connection, isFetched: connectionFetched } = useWhsConnection(userId);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  /* "Sign in again" opens the sign-in form, never the Disconnect sheet: the
     member reaching it has a changed England Golf password and wants syncing
     back, not their connection removed. */
  const [signingInAgain, setSigningInAgain] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const declineHandicapChip = useDeclineHandicapChip();

  /* UNRESOLVED IS NOT ABSENT.
     `useWhsConnection` is disabled until the session resolves `userId`, and a
     DISABLED React Query v5 query is pending with fetchStatus 'idle' - so its
     `isLoading` is FALSE before it has ever run, so it cannot establish that
     the member is disconnected. Settled = session resolved AND the connection
     query actually fetched. */
  const settled = !sessionLoading && connectionFetched;

  /* A connect flow owns its mount until it reports completion. Raise this on
     every settled disconnected render, including after an in-page disconnect;
     page reads settling or a revived connection row must not unmount it. */
  const flowActive = useRef(false);
  const [flowFinished, setFlowFinished] = useState(false);
  if (settled && ownHandicap.settled && !ownHandicap.noHandicap && !connection && !flowFinished) {
    flowActive.current = true;
  }


  const invalidateAll = (conn?: WhsConnection | null) => {
    const c = conn ?? connection;
    if (userId) {
      queryClient.invalidateQueries({ queryKey: whsKeys.connection(userId) });
      queryClient.invalidateQueries({ queryKey: whsKeys.friendLeaderboard(userId) });
      queryClient.invalidateQueries({ queryKey: whsKeys.friendWindowRankings(userId) });
      queryClient.invalidateQueries({ queryKey: whsKeys.friendsActivity(userId) });
      queryClient.invalidateQueries({ queryKey: whsKeys.friendCourseBests(userId) });
    }
    if (c) {
      queryClient.invalidateQueries({ queryKey: whsKeys.trend(c.id) });
      queryClient.invalidateQueries({ queryKey: whsKeys.lastRound(c.id) });
      queryClient.invalidateQueries({ queryKey: whsKeys.counters(c.id) });
      queryClient.invalidateQueries({ queryKey: whsKeys.allScores(c.id) });
      queryClient.invalidateQueries({ queryKey: ['whs-imported-counts', c.id] });
    }
    queryClient.invalidateQueries({ queryKey: ['whs-round-detail'] });
    queryClient.invalidateQueries({ queryKey: ['profile'] });
    queryClient.invalidateQueries({ queryKey: ['user-profile'] });
  };

  const handleDisconnect = async () => {
    setIsWorking(true);
    try {
      const res = await callDisconnectWhs();
      if (!res.ok) {
        console.error('[handicap] disconnect failed', res.error);
        toast.error("Couldn't disconnect. Try again.");
        return;
      }
      setFlowFinished(false);
      invalidateAll();
      // Honest when the stored password would not delete: the member is
      // disconnected either way, and hears in the app when it is gone.
      if (passwordStillStored(res)) toast('Disconnected', { description: PASSWORD_NOT_YET_REMOVED, duration: 10000 });
      else toast.success('Disconnected', { description: 'Your historical data is kept.' });
      setConfirmDisconnect(false);
    } finally {
      setIsWorking(false);
    }
  };

  const handleDelete = async () => {
    setIsWorking(true);
    try {
      const res = await callDeleteWhsData();
      if (!res.ok) {
        console.error('[handicap] delete failed', res.error);
        toast.error("Couldn't delete your handicap data. Try again.");
        return;
      }
      setFlowFinished(false);
      invalidateAll();
      if (passwordStillStored(res)) toast('Data deleted', { description: PASSWORD_NOT_YET_REMOVED, duration: 10000 });
      else toast.success('Data deleted');
      setConfirmDelete(false);
    } finally {
      setIsWorking(false);
    }
  };

  // CONNECT FLOW: immersive. This branch deliberately precedes every page read
  // gate: once active, no connection, trend, pro-status or session update may
  // replace the flow before its own completion callback runs.
  if (flowActive.current && !flowFinished) {
    return (
      <WhsConnectScreen
        onConnected={async () => {
          flowActive.current = false;
          invalidateAll();
          setFlowFinished(true);
          navigate(handicapTabRoute(), { replace: true });
        }}
        onDecline={declineHandicapChip}
      />
    );
  }

  // Session gate + query gate. While EITHER is outstanding we paint the loading
  // state - never the connect flow (which would be a claim about data we do not
  // have yet) and never the connected view.
  if (!ownHandicap.settled) return null;
  if (ownHandicap.noHandicap) return <ProHandicapNote kind={ownHandicap.proKind} pending={ownHandicap.proPending && !ownHandicap.pro} />;
  if (!settled) {
    // No header here: the resolved surface may be immersive (connect flow) or
    // shelled (connected). Painting a header now would flash a bar that then
    // disappears.
    return (
      <div style={{ background: SURFACE, minHeight: '100dvh' }}>
        <div className="px-4 pt-4 pb-0 space-y-3" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 56px)' }}>
          <Skeleton variant="dark" className="h-24 w-full rounded-2xl" />
          <Skeleton variant="dark" className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }


  if (!connection) return null;

  if (signingInAgain) {
    return (
      <WhsConnectScreen
        initialCountryId="gb-eng"
        completeOnSuccess
        reauth={{ onExit: () => setSigningInAgain(false) }}
        onConnected={() => {
          invalidateAll(connection);
          setSigningInAgain(false);
          toast.success('Signed in');
        }}
      />
    );
  }

  return (
    <ManagePageShell
      title={bodyNameForProvider(connection.provider)}
      fill
    >
      <div className="flex flex-col flex-1 min-h-0" style={{ background: CANVAS }}>
        <ManageScreen
          connection={connection}
          onDisconnect={() => setConfirmDisconnect(true)}
          onDelete={() => setConfirmDelete(true)}
          onReconnect={() => setSigningInAgain(true)}
          onSynced={() => invalidateAll(connection)}
        />
      </div>


      <DisconnectConfirmSheet
        open={confirmDisconnect}
        onClose={() => setConfirmDisconnect(false)}
        onConfirm={handleDisconnect}
        isWorking={isWorking}
      />

      <DeleteAllDataConfirmSheet
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        isWorking={isWorking}
      />
    </ManagePageShell>
  );
}

