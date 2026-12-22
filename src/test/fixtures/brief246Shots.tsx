/** Brief 246 fixture only: real profile tab bar and shared tab/default rules, no member reads. */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ProfileTabSwitcher } from '@/pages/ProfilePageV2';
import { profileTabs, defaultProfileTab } from '@/lib/profile/profile98Rules';
import '@/index.css';
import '@/components/profile/overview/profile98.css';
const variants = {
  teaching: { name: 'Teaching pro creator', input: { isVerifiedPro: true, isCreator: true } },
  tour: { name: 'Tour pro creator', input: { isVerifiedPro: true, isTourPro: true, isCreator: true, showTour: true } },
  creator: { name: 'Non-pro creator', input: { isCreator: true, showRounds: true, showHandicap: true } },
};
function Fixture() {
  const key = new URLSearchParams(location.search).get('kind') as keyof typeof variants;
  const v = variants[key] ?? variants.teaching;
  const [active, setActive] = useState(defaultProfileTab(v.input));
  return <main style={{ width: 390, margin: '40px auto', color: '#F8FAFC', background: '#0d0d0d' }}>
    <h1 style={{ fontSize: 20, margin: '0 20px 24px' }}>{v.name}</h1>
    <ProfileTabSwitcher tabs={profileTabs(v.input)} active={active} onChange={setActive} />
    <p style={{ margin: '24px 20px' }} data-testid="selected">Selected: {active}</p>
  </main>;
}
createRoot(document.getElementById('root')!).render(<Fixture />);
