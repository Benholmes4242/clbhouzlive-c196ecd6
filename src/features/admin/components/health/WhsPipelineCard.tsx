/** Read-only WHS queue observability. All figures come from get_admin_whs_pipeline. */
import React from 'react';
import { Link } from 'react-router-dom';
import { adminTheme as t } from '../../theme';
import { Head, Panel, ROW_RULE, FIG_LABEL } from '../analytics/analyticsUi';
import { dateLabel, num } from '../analytics/analyticsFormat';
import type { WhsPipeline } from '../../hooks/useHealthLenses';
import { plural, secsText } from './healthText';
import { H, META } from './healthUi';

export default function WhsPipelineCard({ data }: { data: WhsPipeline }) {
  const d = data;
  const run = d.run_date == null
    ? 'no runs yet'
    : `${dateLabel(d.run_date)} · ${d.run_hour == null ? '-' : `${String(d.run_hour).padStart(2, '0')}:00`} London`;
  const figures = [
    { label: 'Enqueued', value: d.enqueued },
    { label: 'Completed', value: d.completed },
    { label: 'Failed', value: d.failed },
    { label: 'Released', value: d.released },
  ];
  return (
    <Panel>
      <Head title="WHS sync pipeline" side={run} />
      {d.token_state === 'token_expiring' && (
        <div role="status" style={{ marginTop: 10, padding: 10, borderRadius: 10, background: H.tileWarn, color: H.amber, fontSize: 12, fontWeight: 700 }}>
          England Golf token {d.token_reason === 'missing' ? 'is missing' : 'expires before this run should finish'}.
          {d.token_expired_at ? ` Expiry ${dateLabel(d.token_expired_at)}.` : ''}
        </div>
      )}
      <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
        {figures.map((f) => (
          <div key={f.label} style={{ borderRadius: 12, padding: 10, background: f.label === 'Failed' && (f.value ?? 0) > 0 ? H.tileWarn : H.tile }}>
            <div style={FIG_LABEL}>{f.label}</div>
            <div style={{ marginTop: 2, fontSize: 18, fontWeight: 700, color: f.label === 'Failed' && (f.value ?? 0) > 0 ? H.amber : t.ink }}>{num(f.value)}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 11.5, color: t.inkMuted }}>
        <span>Drain duration <strong style={{ color: t.ink }}>{secsText(d.drain_seconds)}</strong></span>
        <span>Errors: {num(d.errors.auth)} auth · {num(d.errors.transient)} transient · {num(d.errors.other)} other</span>
      </div>
      {d.slowest.length > 0 && (
        <>
          <div style={{ marginTop: 14, ...FIG_LABEL }}>Slowest five members</div>
          <div style={{ marginTop: 4 }}>
            {d.slowest.map((member) => (
              <Link key={member.user_id} to={`/admin-v2/users?member=${member.user_id}`} style={{
                display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 10, alignItems: 'center',
                padding: '9px 0', borderTop: ROW_RULE, color: t.ink, textDecoration: 'none',
              }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 700 }}>{member.name ?? '-'}</span>
                  <span style={META}>{member.rounds_new == null ? '-' : plural(member.rounds_new, 'new round')}</span>
                </span>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{secsText(member.seconds)}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </Panel>
  );
}
