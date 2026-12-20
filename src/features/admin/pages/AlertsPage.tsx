/** Read-only admin record. Delivery is separate; rendering a row never sends it. */
import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { adminTheme as t } from '../theme';
import { Button } from '@/components/ui/button';
type Alert = { id: string; created_at: string; title: string; message: string; severity: 'urgent' | 'routine' };
export default function AlertsPage() {
  const q = useQuery({ queryKey: ['admin-v2', 'alerts'], refetchInterval: 60_000, queryFn: async () => {
    const { data, error } = await supabase.functions.invoke('admin-alerts');
    if (error || !Array.isArray(data?.alerts)) throw new Error('Could not load alerts');
    return data.alerts as Alert[];
  } });
  useEffect(() => { const refresh = () => { void q.refetch(); }; window.addEventListener('admin-v2:refetch', refresh); return () => window.removeEventListener('admin-v2:refetch', refresh); }, [q.refetch]);
  return <section aria-label="System notices" style={{ padding: '16px 12px 24px', maxWidth: 1280, margin: '0 auto' }}>
    <p style={{ color: t.inkMuted, fontSize: 13 }}>Latest 100 alerts, newest first. Urgent alerts need same-day attention.</p>
    {q.isLoading ? <p role="status">Loading alerts…</p> : q.isError ? <div role="alert"><p>Couldn't load alerts. Try again.</p><Button variant="outline" onClick={() => void q.refetch()}>Try again</Button></div> : !q.data?.length ? <p>No alerts recorded.</p> : <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {q.data.map(a => <li key={a.id} style={{ padding: '16px 0', borderBottom: `1px solid ${t.hairline}`, overflowWrap: 'anywhere' }}>
        <div style={{ color: a.severity === 'urgent' ? t.danger : t.inkMuted, fontSize: 11, fontWeight: 600 }}>{a.severity === 'urgent' ? 'Urgent' : 'Routine'} · {new Date(a.created_at).toLocaleString('en-GB')}</div>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: '8px 0' }}>{a.title}</h2><p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: t.inkMuted }}>{a.message}</p>
      </li>)}
    </ul>}
  </section>;
}
