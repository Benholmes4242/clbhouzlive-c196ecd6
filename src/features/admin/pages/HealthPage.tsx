/**
 * Admin Health: four lenses, Status / Golf data / App / Jobs (BRIEF_HEALTH).
 * Figures come from the get_admin_health_* RPCs and the existing service
 * hooks; nothing on this page reads a table. ?tab=settings and ?tab=video
 * keep their old pages (URL only); admins without manageAdmins only ever see
 * Settings here.
 */
import React, { useEffect } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { usePanelRole } from '@/hooks/usePanelRole';
import { panelCan } from '@/lib/panelCan';
import AnalyticsLenses from '../components/analytics/AnalyticsLenses';
import StatusLens from '../components/health/StatusLens';
import GolfDataLens from '../components/health/GolfDataLens';
import AppLens from '../components/health/AppLens';
import JobsLens from '../components/health/JobsLens';
import { HEALTH_LENSES, canonicalHealthParams, healthViewOf, type HealthLens } from '../components/health/healthLens';
import VideoPerfPage from './VideoPerfPage';
import AdminLoading from '../components/AdminLoading';

const COLUMN: React.CSSProperties = {
  padding: '10px 12px 24px', display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 1280, margin: '0 auto',
  fontVariantNumeric: 'tabular-nums',
};

export default function HealthPage() {
  const { role, loading } = usePanelRole();
  // Every usePanelRole instance starts at 'none'; deciding before the role
  // resolves (or after a failed check, 'unknown') would redirect full admins.
  const pending = loading || role === 'unknown';
  const can = panelCan(role);
  const [params, setParams] = useSearchParams();
  const view = healthViewOf(params, can.manageAdmins);

  useEffect(() => {
    if (pending) return;
    const next = canonicalHealthParams(params, view);
    if (next) setParams(next, { replace: true });
  }, [pending, params, view, setParams]);

  if (pending) return <div style={COLUMN}><AdminLoading /></div>;

  // Settings is its own route since BRIEF_ADMIN_SETTINGS; the old tab redirects.
  if (view.kind === 'settings') return <Navigate to="/admin-v2/settings" replace />;
  if (view.kind === 'video') return <VideoPerfPage />;

  const setLens = (l: HealthLens) => {
    const next = new URLSearchParams(params);
    next.delete('tab');
    next.set('lens', l);
    setParams(next, { replace: true });
  };

  return (
    <div style={COLUMN}>
      <AnalyticsLenses lens={view.lens} onLens={setLens} items={HEALTH_LENSES} label="Health lenses" />
      {view.lens === 'status' && <StatusLens />}
      {view.lens === 'golf' && <GolfDataLens />}
      {view.lens === 'app' && <AppLens />}
      {view.lens === 'jobs' && <JobsLens />}
    </div>
  );
}
