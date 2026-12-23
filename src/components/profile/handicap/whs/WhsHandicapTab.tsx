import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWhsConnection } from '@/lib/whs/hooks';
import { useRefreshOnOpen } from '@/lib/whs/useRefreshOnOpen';
import { useDeclineHandicapChip } from '@/lib/whs/useDeclineHandicapChip';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import WhsConnectScreen from './WhsConnectScreen';
import HandicapDashboard from './HandicapDashboard';
import NotConnectedSection from './sections/NotConnectedSection';
import { Button } from '@/components/ui/button';
import './profileHandicap106.css';

interface Props {
  userId: string;
  /** First name of the profile owner — threaded down for name-prefixed copy. */
  ownerFirstName?: string | null;
}

export const SkeletonView = () => (
  <div className="ph106-skeleton" aria-hidden="true">
    <div className="ph106-skeleton-index"><span className="ph106-bone ph106-bone-kicker"/>
      <div className="ph106-skeleton-value-row"><span className="ph106-bone ph106-bone-value"/><div><span className="ph106-bone ph106-bone-move"/><span className="ph106-bone ph106-bone-window"/></div></div>
      <div className="ph106-chips">{[0,1,2].map(n => <span key={n} className="ph106-bone ph106-bone-chip"/>)}</div>
      <span className="ph106-bone ph106-bone-chart"/><div className="ph106-range">{[0,1,2].map(n => <span key={n} className="ph106-bone ph106-bone-tile"/>)}</div>
    </div>
    <section className="ph106-section"><div className="ph106-head"><span className="ph106-bone ph106-bone-next-kicker"/><span className="ph106-bone ph106-bone-title"/></div><div className="ph106-skeleton-card"><span className="ph106-bone ph106-bone-card"/></div></section>
  </div>
);

export const WhsHandicapTab: React.FC<Props> = ({ userId, ownerFirstName = null }) => {
  const navigate = useNavigate();
  const { user: sessionUser, loading: sessionLoading } = useSupabaseSession();
  const { data: connection, isFetched, isError, refetch } = useWhsConnection(userId);
  const declineHandicapChip = useDeclineHandicapChip();
  // Your own screen only: a visitor's view never asks England Golf for anything.
  useRefreshOnOpen(userId, connection, !!sessionUser?.id && userId === sessionUser.id);

  /* THE CONNECT FLOW OWNS ITS OWN COMPLETION.
     A connection row appearing is NOT the end of the flow - the member still
     has the connected screen to read and its CTA to tap. So the flow latches
     at first settled render: if it started without a connection, it stays
     mounted until it calls onConnected (fired from that CTA only). */
  const startedDisconnected = useRef<boolean | null>(null);
  const [flowFinished, setFlowFinished] = useState(false);

  /* UNRESOLVED IS NOT ABSENT.
     `useWhsConnection` is disabled until `userId` exists, and a DISABLED React
     Query v5 query is pending with fetchStatus 'idle' - so `isLoading` is FALSE
     before it has ever run. `!isLoading` therefore does NOT mean settled, and
     latching on it recorded "disconnected" for connected members. */
  const settled = !sessionLoading && isFetched;

  if (!settled && !isError) return <SkeletonView />;

  if (startedDisconnected.current === null && !isError) {
    startedDisconnected.current = !connection;
  }



  // Never fall through to WhsConnectScreen when the query errored — an
  // already-connected user would be prompted to reconnect. Show a retry
  // state instead (dark card matches the /handicap route theme).
  if (isError) {
    return (
      <div className="ph106-error">
        <div className="ph106-error-title">Couldn't load your handicap</div><div className="ph106-error-body">Check your connection and try again.</div>
        <Button type="button" variant="ghost" className="ph106-white-button" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  // The flow stays mounted while it is unfinished, even once a connection row
  // exists - the connected screen is the last thing the member sees.
  if (!connection || (startedDisconnected.current === true && !flowFinished)) {
    // SECTION K2. Own profile and no connection: the page is ONE section, not
    // ten withheld ones. The redirect to /manage/handicap is gone — the member
    // now reads what the page becomes and taps into that same existing flow.
    if (!connection && userId === sessionUser?.id) {
      return <NotConnectedSection />;
    }

    // Friend view without a connection: keep existing behavior unchanged.
    return (
      <WhsConnectScreen
        onConnected={async () => {
          // Refresh the shared ['whs-connection', userId] cache.
          let res = await refetch();
          // Guard: server-side propagation lag after callConnectWhs. Retry
          // once after a short delay before giving up.
          if (!res.data) {
            await new Promise((r) => setTimeout(r, 500));
            res = await refetch();
          }
          // Only now is the flow over - fired from the connected screen's CTA.
          setFlowFinished(true);
        }}
        onDecline={declineHandicapChip}
        layout="embedded"
      />
    );
  }


  return <HandicapDashboard connection={connection} userId={userId} isOwnProfile={!!sessionUser?.id && userId === sessionUser.id} ownerFirstName={ownerFirstName} />;
};

export default WhsHandicapTab;
