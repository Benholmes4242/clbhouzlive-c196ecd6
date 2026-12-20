/** Browser-only regression fixture; not imported by the app or registered
 * as a route. The browser runner serves its entry document locally and
 * intercepts every data read. It uses the production gate and cover band. */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemberStatus, statusKeys } from '@/features/honours/useStatus';
import { useStatusHeroReady } from '@/features/honours/useStatusHeroReady';
import { holdsTier } from '@/features/status/statusRules';
import { StatusLine } from '@/features/status/StatusLine';
import { ProfileCoverBand } from '@/components/profile/hero/ProfileCoverBand';
import Pressable from '@/components/ui/Pressable';
import '@/index.css';

const MEMBER = '00000000-0000-4000-8000-000000000001';
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Visit() {
  const profile = useQuery({ queryKey: ['status-proof-profile'], queryFn: () => fetch('/__status-proof-profile').then((r) => r.json()) });
  const status = useMemberStatus(MEMBER);
  const paint = useStatusHeroReady({ userId: MEMBER, profileReady: profile.isSuccess,
    eligibilityReady: true, eligible: true, statusSettled: status.isFetched && !status.isFetching,
    status: holdsTier(status.data) ? status.data : null });
  return <>
    <output data-testid="read-state">{status.isFetching ? 'pending' : status.data?.tier ?? 'empty'}</output>
    <output data-testid="profile-state">{profile.isSuccess ? 'ready' : 'pending'}</output>
    {paint.ready ? <div data-testid="painted-hero"><ProfileCoverBand coverUrl={null}
      displayName="Danny Burton" verified={false} subline="Sundridge Park · England"
      avatar={<span />}
      socialLine={<div className="pf98-social"><b>24</b> friends<span className="pf98-social-sep">·</span><b>82</b> followers</div>}
      statusLine={paint.status ? <StatusLine status={paint.status} onOpen={() => {}} /> : undefined}
      glass={<div className="ov48-glass pf98-glass"><div className="ov48-glass-left"><div className="ov48-glass-copy"><div className="ov48-glass-label">Handicap index</div><div className="ov48-glass-name">In form</div><div className="ov48-glass-sub">Your latest rounds</div></div></div><div className="ov48-glass-figure">+3.1<span className="ov48-glass-unit">Index</span></div></div>}
    /></div> : <output data-testid="hero-pending">Waiting to paint</output>}
  </>;
}

function Proof() {
  const [visit, setVisit] = useState(0);
  const queries = useQueryClient();
  return <><Visit key={visit} /><div style={{ position: 'fixed', bottom: 24, left: 16, zIndex: 10 }}>
    <Pressable as="button" onPress={() => { void queries.invalidateQueries({ queryKey: statusKeys.member(MEMBER) }); }}>Refetch status</Pressable>
    <Pressable as="button" onPress={() => setVisit((n) => n + 1)}>Next visit</Pressable>
  </div></>;
}

createRoot(document.getElementById('root')!).render(<QueryClientProvider client={client}><Proof /></QueryClientProvider>);