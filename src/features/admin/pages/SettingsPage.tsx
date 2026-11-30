import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * ADMIN_SETTINGS_V3 — the admin Settings page at /admin-v2/settings in the v3
 * grammar, an exact build of the signed-off mock cc3-settings.html.
 *
 * Order for a full admin: You, Maintenance, Team, Get the app, This device.
 * Limited and moderator roles see You and This device only. Every figure is
 * derived from useAdminSettings (get_admin_settings), useMembersOverview and
 * the ['admin-v2','me'] profile query; nothing here adds a read.
 *
 * Colour law: CC3 tokens only, no amber. Red only for bad, green only for good.
 * Names, emails, IDs and links wrap (overflowWrap anywhere), never clipped.
 * The Diagnostics sheet and the confirm / store-link / flag sheets keep their
 * behaviour; their primitive stays on adminTheme.
 */
import { SECTION_EYEBROW, SECTION_TITLE } from '@/lib/tokens/type';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ChevronRight, Plus } from 'lucide-react';
import { toast } from '@/lib/toast';
import { supabase } from '@/integrations/supabase/client';
import { usePanelRole } from '@/hooks/usePanelRole';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { panelCan } from '@/lib/panelCan';
import { adminTheme as t } from '../theme';
import { useAdminSettings } from '../hooks/useAdminSettings';
import { useMembersOverview, type MembersOverview } from '../hooks/useMembersRadar';
import { formatAgo } from '../lib/formatAgo';
import { londonHM } from '../components/analytics/analyticsFormat';
import { CC3, NUM, PANEL_TITLE, PANEL_META } from '../components/InboxPanels';
import { btnOutline } from '../components/InboxQueueRow';
import { useAdminPillVisibility } from '@/hooks/useAdminPillVisibility';
import { isPerfEnabled, setPerfLive, subscribePerfLive } from '@/perf/navTiming';
import { audioDebugEnabled, setAudioDebugEnabled, subscribeAudioDebugEnabled } from '@/perf/audioDebug';
import { removePersistedQueryCache } from '@/lib/queryPersister';
import { isMedianApp } from '@/utils/median/isMedianApp';
import { PAGE_CANVAS } from '@/lib/tokens/surfaces';

/** The mock's initials ground; CC3 has no key for it, the variable lives in index.css. */
const INITIALS = 'var(--cc3-initials)';
const BAD_LINE = 'rgba(255,123,114,0.45)';
const BAD_SOFT = 'rgba(255,123,114,0.06)';
/** Kept only for the unchanged Diagnostics sheet textarea (brief: sheet stays exactly as it is). */
const DIAG_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const WRAP: React.CSSProperties = { overflowWrap: 'anywhere' };

/* ─── shared pieces ─── */

const PANEL: React.CSSProperties = { background: CC3.surface, borderRadius: 16, padding: 14 };
const LIST: React.CSSProperties = { background: CC3.surface, borderRadius: 16, padding: '14px 0 4px' };
const ROW: React.CSSProperties = { padding: '11px 14px', borderTop: `1px solid ${CC3.hair}` };
const MINI: React.CSSProperties = { fontSize: 10, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: CC3.faint };
const SMALL_BTN: React.CSSProperties = {
  ...btnOutline(), height: 30, padding: '0 8px', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em',
  textTransform: 'uppercase', fontFamily: 'inherit', minWidth: 0,
};
const BIG_BTN: React.CSSProperties = {
  ...btnOutline(), height: 36, padding: '0 14px', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em',
  textTransform: 'uppercase', gap: 7, fontFamily: 'inherit', textDecoration: 'none', minWidth: 0,
};
const LINE2: React.CSSProperties = { display: 'block', fontSize: 11, color: CC3.faint, marginTop: 2, lineHeight: 1.35, ...WRAP };
const NAME: React.CSSProperties = { display: 'block', fontSize: 13.5, fontWeight: 700, lineHeight: 1.25, ...WRAP };

function Switch({ checked, onChange, label, danger }: {
  checked: boolean; onChange: () => void; label: string; danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      style={{
        flexShrink: 0, width: 44, height: 26, borderRadius: 999, border: 'none', padding: 0,
        position: 'relative', cursor: 'pointer', transition: 'background .15s',
        background: checked ? (danger ? CC3.bad : CC3.ink) : CC3.track,
        boxShadow: checked ? 'none' : `inset 0 0 0 1px ${CC3.line}`,
      }}
    >
      <span style={{
        position: 'absolute', top: 3, left: checked ? 21 : 3, width: 20, height: 20,
        borderRadius: '50%', background: checked ? CC3.canvas : CC3.mute, transition: 'left .15s',
      }} />
    </button>
  );
}

function ListPanel({ title, side, children, alert }: {
  title: string; side: React.ReactNode; children: React.ReactNode; alert?: boolean;
}) {
  return (
    <section
      data-panel={title}
      style={{
        ...LIST,
        ...(alert ? { boxShadow: `inset 0 0 0 1px ${BAD_LINE}`, background: `linear-gradient(${BAD_SOFT}, ${BAD_SOFT}), ${CC3.surface}` } : null),
      }}
    >
      <div style={{ padding: '0 14px', marginBottom: 12, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <h2 style={{ margin: 0, ...PANEL_TITLE }}>{title}</h2>
        <span style={{ ...PANEL_META, textAlign: 'right' }}>{side}</span>
      </div>
      {children}
    </section>
  );
}

function Dot({ tone }: { tone: 'good' | 'bad' }) {
  return <span data-tone={tone} style={{ width: 7, height: 7, borderRadius: '50%', display: 'inline-block', flex: 'none', background: tone === 'good' ? CC3.good : CC3.bad }} />;
}

function Initials({ text, size }: { text: string; size: 36 | 44 }) {
  return (
    <span data-tone="neutral" data-initials="" style={{
      width: size, height: size, borderRadius: size === 44 ? 12 : 11, background: INITIALS, color: CC3.mute,
      fontSize: size === 44 ? 14 : 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none',
    }}>{text}</span>
  );
}

/** The brief's bottom-sheet primitive: scrim 0.62, 22px top corners, grabber. */
function Sheet({ open, onClose, label, children }: {
  open: boolean; onClose: () => void; label: string; children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 250, background: 'rgba(0,0,0,0.62)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 520, padding: '10px 20px 34px', borderRadius: '22px 22px 0 0',
          background: t.surface, borderTop: `1px solid ${t.line}`, maxHeight: '88dvh', overflowY: 'auto',
        }}
      >
        <div style={{ width: 40, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.2)', margin: '0 auto' }} />
        {children}
      </section>
    </div>
  );
}

function initialsOf(name: string): string {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

function shellLabel(): string {
  if (!isMedianApp()) return 'Browser';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('android')) return 'Android app';
  return 'iOS app';
}

const LONDON_DAY = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'short' });
const LONDON_YMD = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' });

/** "19 Oct" in Europe/London. */
export function londonDayMonth(iso: string): string { return LONDON_DAY.format(new Date(iso)); }
function isLondonToday(iso: string, now = Date.now()): boolean {
  return LONDON_YMD.format(new Date(iso)) === LONDON_YMD.format(new Date(now));
}

/** 4a state sentence. */
export function maintenanceLine(
  on: boolean,
  changedAt: string | null | undefined,
  by: { user_id: string; name: string } | null | undefined,
  viewerId: string | undefined,
  now = Date.now(),
): string {
  const who = by ? (by.user_id === viewerId ? 'you' : by.name) : null;
  const byPart = who ? ` by ${who}` : '';
  if (on) {
    const when = changedAt
      ? `${isLondonToday(changedAt, now) ? '' : `${londonDayMonth(changedAt)}, `}${londonHM(changedAt)}`
      : londonHM(null);
    return `Members see the wall. On since ${when}${byPart}.`;
  }
  if (!changedAt) return 'Members are in.';
  return `Members are in. Last turned off ${londonDayMonth(changedAt)}, ${londonHM(changedAt)}${byPart}.`;
}

/** 4b cumulative reach: admins and suspended members excluded. */
export function wallReach(members: MembersOverview['members'], now = Date.now()) {
  const eligible = members.filter((m) => !m.admin_role && !m.is_suspended);
  const within = (days: number) => eligible.filter((m) => {
    if (!m.last_seen_at) return false;
    const ts = new Date(m.last_seen_at).getTime();
    return Number.isFinite(ts) && now - ts <= days * 86_400_000;
  }).length;
  return { today: within(1), week: within(7), month: within(30), all: eligible.length };
}

/* ─── 3. You (every role) ─── */

function YouPanel({ role }: { role: 'full' | 'limited' | 'moderator' }) {
  const { user } = useSupabaseSession();
  const me = useQuery({
    queryKey: ['admin-v2', 'me'],
    staleTime: 600_000,
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase.from('user_profiles').select('display_name, username').eq('id', user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const email = user?.email ?? '';
  const name = me.data?.display_name || email.split('@')[0] || 'Admin';
  const initials = initialsOf(me.data?.display_name || email || 'A');
  const roleLabel = { full: 'Full admin', limited: 'Limited admin', moderator: 'Moderator' }[role];

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success('Signed out');
      window.location.assign('/');
    } catch (e) {
      toast.error('Sign out failed', { description: (e as { message?: string })?.message });
    }
  };

  return (
    <section data-panel="You" style={PANEL}>
      <div style={{ display: 'grid', gridTemplateColumns: '44px minmax(0,1fr) auto', columnGap: 12, alignItems: 'center' }}>
        <Initials text={initials} size={44} />
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 16, fontWeight: 700, lineHeight: 1.25, ...WRAP }}>{name}</span>
          <span style={{ display: 'block', fontSize: 12, color: CC3.mute, marginTop: 2, lineHeight: 1.35, ...WRAP }}>{email}</span>
        </span>
        <span data-tone="neutral" data-role-pill="" style={{
          height: 22, padding: '0 8px', borderRadius: 999, display: 'inline-flex', alignItems: 'center',
          background: CC3.inset, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: CC3.ink,
        }}>{roleLabel}</span>
      </div>
      <div style={{
        marginTop: 12, padding: '9px 6px 9px 12px', borderRadius: 12, background: CC3.inset,
        display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12, alignItems: 'center',
      }}>
        <span style={{ minWidth: 0 }}>
          <span style={MINI}>User ID</span>
          <span style={{ display: 'block', fontSize: 11.5, color: CC3.mute, marginTop: 3, lineHeight: 1.35, ...WRAP }}>{user?.id ?? ''}</span>
        </span>
        <button
          type="button"
          onClick={() => { navigator.clipboard?.writeText(user?.id ?? '').then(() => toast.success('Copied')); }}
          style={SMALL_BTN}
        >
          Copy
        </button>
      </div>
      <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
        <Link to="/clubhouse" style={BIG_BTN}>
          <ArrowLeft size={14} style={{ flexShrink: 0 }} aria-hidden />Back to app
        </Link>
        <button type="button" onClick={signOut} style={{ ...BIG_BTN, color: CC3.bad, border: `1px solid ${BAD_LINE}` }}>
          Sign out
        </button>
      </div>
    </section>
  );
}

/* ─── 4. Maintenance + confirm sheet ─── */

function MaintenancePanel({ settings, setConfig, viewerId }: {
  settings: ReturnType<typeof useAdminSettings>;
  setConfig: (key: string, value: string) => Promise<boolean>;
  viewerId: string | undefined;
}) {
  const overview = useMembersOverview();
  const maintenance = settings.data?.maintenance;
  const on = maintenance?.on ?? false;
  const savedMessage = maintenance?.message ?? '';
  const [message, setMessage] = useState(savedMessage);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { setMessage(savedMessage); }, [savedMessage]);
  const changed = message !== savedMessage;

  // Grow to fit, so the whole message is always visible (no internal scrolling).
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(72, el.scrollHeight + 2)}px`;
  }, [message]);
  useEffect(() => {
    const fit = () => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${Math.max(72, el.scrollHeight + 2)}px`;
    };
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const saveMessage = async () => {
    if (changed && message.trim()) await setConfig('maintenance_message', message.trim());
  };
  const turnOff = async () => {
    if (await setConfig('maintenance_mode', 'off')) toast.success('Maintenance off');
  };
  const turnOn = async () => {
    if (changed && message.trim()) {
      if (!(await setConfig('maintenance_message', message.trim()))) return;
    }
    if (await setConfig('maintenance_mode', 'on')) {
      setConfirmOpen(false);
      toast.success('Maintenance on');
    }
  };

  const line = maintenanceLine(on, maintenance?.changed_at, maintenance?.changed_by, viewerId);
  const reach = overview.data ? wallReach(overview.data.members ?? []) : null;
  const fig = (n: number | undefined) => (n == null ? '—' : n);

  return (
    <ListPanel title="Maintenance" side="every member, live" alert={on}>
      <div style={{ padding: '0 14px 12px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Dot tone={on ? 'bad' : 'good'} />
            <span data-tone={on ? 'bad' : undefined} style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1, color: on ? CC3.bad : CC3.ink }}>{on ? 'On' : 'Off'}</span>
          </span>
          <span data-maintenance-line="" style={{ display: 'block', marginTop: 4, fontSize: 11.5, color: CC3.mute, lineHeight: 1.4 }}>{line}</span>
        </span>
        <Switch
          checked={on}
          danger
          label="Maintenance mode"
          onChange={() => { if (on) void turnOff(); else setConfirmOpen(true); }}
        />
      </div>

      <div style={ROW}>
        <span style={MINI}>{on ? 'Who the wall is stopping' : 'Who the wall would stop'}</span>
        <div data-reach="" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8, marginTop: 10 }}>
          {([['Today', reach?.today], ['This week', reach?.week], ['This month', reach?.month], ['All', reach?.all]] as const).map(([label, n]) => (
            <div key={label} style={{ minWidth: 0 }}>
              <div style={MINI}>{label}</div>
              <div data-reach-figure={label} style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1, marginTop: 3 }}>{fig(n)}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10.5, color: CC3.faint, marginTop: 6, lineHeight: 1.4 }}>Members last seen in each window, counted cumulatively. Admins skip the wall.</div>
      </div>

      <div style={ROW}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
          <label htmlFor="maintenance-message" style={MINI}>What members see</label>
          <span style={PANEL_META}>{message.length} characters</span>
        </div>
        <textarea
          id="maintenance-message"
          ref={textareaRef}
          maxLength={280}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onBlur={() => { if (!on) void saveMessage(); }}
          style={{
            display: 'block', width: '100%', boxSizing: 'border-box', minHeight: 72, padding: '11px 12px', borderRadius: 12,
            border: `1px solid ${CC3.line}`, background: CC3.canvas, color: CC3.ink, fontFamily: 'inherit',
            fontSize: 13, lineHeight: 1.45, resize: 'none', overflow: 'hidden',
          }}
        />
        <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 10.5, color: CC3.faint, lineHeight: 1.4 }}>Members see a change within 60 seconds.</span>
          {changed ? (
            <button type="button" onClick={() => void saveMessage()} style={SMALL_BTN}>Save message</button>
          ) : <span />}
        </div>
      </div>

      <Sheet open={confirmOpen} onClose={() => setConfirmOpen(false)} label="Lock members out?">
        <div style={{ marginTop: 18, ...SECTION_EYEBROW, color: t.dangerText }}>Maintenance mode</div>
        <h2 style={{ margin: '5px 0 0', ...SECTION_TITLE }}>Lock members out?</h2>
        <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.5, color: t.inkMuted }}>
          Every member sees this screen until you turn it off. You and the other admins stay in.
        </p>
        <div style={{ marginTop: 18, fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: t.inkFaint }}>What members see</div>
        {/* MaintenanceWall takes no compact/preview prop, so the mock's preview is drawn directly. */}
        <div style={{
          marginTop: 8, height: 220, borderRadius: 16, background: PAGE_CANVAS, border: `1px solid ${t.line}`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 28px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.04em', color: '#F8FAFC' }}>clbhouz</div>
          <div style={{ marginTop: 14, fontSize: 15, lineHeight: 1.45, color: 'rgba(248,250,252,0.72)' }}>{message}</div>
        </div>
        <button
          type="button"
          onClick={() => { setConfirmOpen(false); requestAnimationFrame(() => textareaRef.current?.focus()); }}
          style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', height: 36, border: 0, background: 'transparent', fontSize: 13, fontWeight: 600, color: CC3.ink, cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
        >
          Edit the message
        </button>
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            onClick={() => void turnOn()}
            style={{ height: 52, borderRadius: 14, border: 0, background: t.danger, color: t.canvas, fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Turn maintenance on
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            style={{ height: 48, borderRadius: 14, border: 0, background: 'transparent', color: t.inkMuted, fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Cancel
          </button>
        </div>
      </Sheet>
    </ListPanel>
  );
}

/* ─── 5. Team (replaces Staff accounts and Admin access) ─── */

const ROLE_ORDER: Record<string, number> = { full: 0, limited: 1, moderator: 2 };
const ROLE_WORD: Record<string, string> = { full: 'Full', limited: 'Limited', moderator: 'Moderator' };

export interface TeamPerson {
  user_id: string;
  name: string;
  email: string;
  role: string | null;
  staff: boolean;
  member: MembersOverview['members'][number] | undefined;
}

/** Union of overview.team and settings.staff, each person once; viewer first, then Full, Limited, Moderator, then staff-only. */
export function teamPeople(
  team: MembersOverview['team'],
  staff: { user_id: string; email: string; name: string }[],
  members: MembersOverview['members'],
  viewerId: string | undefined,
): TeamPerson[] {
  const memberOf = (id: string) => members.find((m) => m.user_id === id);
  const staffOf = (id: string) => staff.find((s) => s.user_id === id);
  const byId = new Map<string, TeamPerson>();
  for (const a of team) {
    if (byId.has(a.user_id)) continue;
    const m = memberOf(a.user_id); const s = staffOf(a.user_id);
    byId.set(a.user_id, {
      user_id: a.user_id, name: a.display_name || s?.name || m?.display_name || 'Member',
      email: s?.email || m?.email || '', role: a.role, staff: !!s, member: m,
    });
  }
  for (const s of staff) {
    if (byId.has(s.user_id)) continue;
    const m = memberOf(s.user_id);
    byId.set(s.user_id, { user_id: s.user_id, name: s.name || m?.display_name || 'Member', email: s.email || m?.email || '', role: null, staff: true, member: m });
  }
  const rank = (p: TeamPerson) => (p.user_id === viewerId ? -1 : p.role ? (ROLE_ORDER[p.role] ?? 2) : 3);
  return [...byId.values()].sort((a, b) => rank(a) - rank(b));
}

function TeamPanel({ settings, setStaff, viewerId }: {
  settings: ReturnType<typeof useAdminSettings>;
  setStaff: (userId: string, staff: boolean) => Promise<boolean>;
  viewerId: string | undefined;
}) {
  const overview = useMembersOverview();
  const staff = settings.data?.staff ?? [];
  const team = overview.data?.team ?? [];
  const members = overview.data?.members ?? [];
  const invites = overview.data?.invites ?? [];
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState('');
  // Optimistic target state per person; the row settles on refetch.
  const [flipping, setFlipping] = useState<Record<string, boolean>>({});

  const people = teamPeople(team, staff, members, viewerId);

  const flip = async (userId: string, next: boolean) => {
    setFlipping((f) => ({ ...f, [userId]: next }));
    const ok = await setStaff(userId, next);
    if (!ok) setFlipping((f) => { const n = { ...f }; delete n[userId]; return n; });
  };

  const flagged = new Set(staff.map((s) => s.user_id));
  const needle = search.trim().toLowerCase();
  const candidates = members
    .filter((m) => !flagged.has(m.user_id))
    .filter((m) => !needle || [m.display_name, m.username, m.email].some((v) => v?.toLowerCase().includes(needle)))
    .slice(0, 8);

  const B: React.CSSProperties = { color: CC3.ink, fontWeight: 700 };
  const daysLeft = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));

  return (
    <ListPanel title="Team" side={<><b style={B}>{team.length}</b> admins · <b style={B}>{staff.length}</b> staff</>}>
      <div style={{ padding: '0 14px 10px', marginTop: -6, fontSize: 11.5, color: CC3.mute, lineHeight: 1.4 }}>
        Staff are left out of every activity figure: <b style={B}>{staff.length} of {overview.data?.total ?? '—'}</b> accounts.
      </div>
      {people.map((p) => {
        const isYou = p.user_id === viewerId;
        const checked = flipping[p.user_id] ?? p.staff;
        const when = isYou ? 'active now' : p.member?.last_seen_at ? `last in ${formatAgo(p.member.last_seen_at, { suffix: true })}` : 'not seen yet';
        return (
          <div key={p.user_id} data-team-row={p.user_id} style={ROW}>
            <div style={{ display: 'grid', gridTemplateColumns: '36px minmax(0,1fr) auto', columnGap: 12, alignItems: 'center' }}>
              <Initials text={initialsOf(p.name || p.email || 'M')} size={36} />
              <span style={{ minWidth: 0 }}>
                <span style={NAME}>
                  <InlineProMemberName userId={p.user_id} flow="text">{p.name}</InlineProMemberName>
                  {isYou ? <span style={{ fontSize: 11, fontWeight: 600, color: CC3.faint }}> You</span> : null}
                </span>
                {p.email ? <span style={LINE2}>{p.email}</span> : null}
                <span style={LINE2}>
                  <b style={{ color: CC3.mute, fontWeight: 600 }}>{p.role ? (ROLE_WORD[p.role] ?? 'Moderator') : 'Member'}</b>
                  {` · ${when}`}{p.member ? ` · ${p.member.rounds_total} rounds` : ''}
                </span>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <span style={MINI}>Staff</span>
                <Switch checked={checked} label={`Staff account ${p.email}`} onChange={() => void flip(p.user_id, !checked)} />
              </span>
            </div>
          </div>
        );
      })}
      {invites.length ? invites.map((inv) => (
        <div key={inv.id} data-invite={inv.id} style={ROW}>
          <span style={NAME}>{inv.display_name || inv.email || 'Invite'}</span>
          <span style={LINE2}>
            Invited · {ROLE_WORD[inv.role ?? ''] ?? 'Moderator'} · {inv.expired || new Date(inv.expires_at).getTime() <= Date.now()
              ? <span data-tone="bad" style={{ color: CC3.bad }}>expired</span>
              : `expires in ${daysLeft(inv.expires_at)} days`}
          </span>
        </div>
      )) : (
        <div style={{ ...ROW, padding: '9px 14px' }}>
          <span style={{ fontSize: 11, color: CC3.faint }}>No pending admin invites.</span>
        </div>
      )}
      <div style={{
        padding: '10px 14px 8px', borderTop: `1px solid ${CC3.hair}`, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))',
        gap: 8, fontSize: 11, color: CC3.faint, lineHeight: 1.35,
      }}>
        {[['Full', 'everything'], ['Limited', 'no platform or roles'], ['Moderator', 'reports and inbox']].map(([k, v]) => (
          <span key={k}><b style={{ display: 'block', color: CC3.mute, fontWeight: 600 }}>{k}</b>{v}</span>
        ))}
      </div>
      <button
        type="button"
        onClick={() => { setAddOpen(true); setSearch(''); }}
        style={{
          height: 40, width: '100%', border: 0, borderTop: `1px solid ${CC3.hair}`, background: 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: CC3.mute, cursor: 'pointer', fontFamily: 'inherit',
        }}
      >
        <Plus size={13} style={{ flexShrink: 0 }} aria-hidden />Flag another account
      </button>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} label="Flag another account">
        <h2 style={{ margin: '18px 0 0', ...SECTION_TITLE }}>Flag another account</h2>
        <input
          type="search"
          aria-label="Find a member"
          placeholder="Name, username or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            marginTop: 14, width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 10,
            border: `1px solid ${t.line}`, background: t.canvas, color: t.ink, fontFamily: 'inherit', fontSize: 14,
          }}
        />
        <div style={{ marginTop: 10 }}>
          {candidates.map((m) => (
            <button
              key={m.user_id}
              type="button"
              onClick={() => { void setStaff(m.user_id, true); setAddOpen(false); }}
              style={{
                width: '100%', padding: '12px 0', border: 0, borderTop: `1px solid ${t.hairline}`, background: 'transparent',
                display: 'block', textAlign: 'left', cursor: 'pointer', color: t.ink, fontFamily: 'inherit',
              }}
            >
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600, ...WRAP }}><InlineProMemberName userId={m.user_id} flow="text">{m.display_name || m.username || 'Member'}</InlineProMemberName></span>
              <span style={{ display: 'block', marginTop: 2, fontSize: 12, color: t.inkFaint, ...WRAP }}>{m.email ?? (m.username ? `@${m.username}` : '')}</span>
            </button>
          ))}
          {needle && candidates.length === 0 ? (
            <div style={{ padding: '12px 0', fontSize: 13, color: t.inkFaint }}>No member matches "{search.trim()}"</div>
          ) : null}
        </div>
      </Sheet>
    </ListPanel>
  );
}

/* ─── 6. Get the app ─── */

function GetTheAppPanel({ settings, setConfig }: {
  settings: ReturnType<typeof useAdminSettings>;
  setConfig: (key: string, value: string) => Promise<boolean>;
}) {
  const links = settings.data?.links;
  const [editing, setEditing] = useState<'app' | 'play' | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const openEditor = (which: 'app' | 'play') => {
    setEditing(which);
    setValue(which === 'app' ? links?.app_store_url ?? '' : links?.play_store_url ?? '');
    setError(null);
  };
  const remove = async () => {
    await setConfig('play_store_url', '');
    setEditing(null);
  };

  const strip = (url: string) => url.replace(/^https:\/\//, '');
  const status = (live: boolean) => (
    <span data-tone={live ? 'good' : 'bad'} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: live ? CC3.good : CC3.bad }}>
      <Dot tone={live ? 'good' : 'bad'} />{live ? 'Live' : 'Not set'}
    </span>
  );
  const row = (label: string, sub: string, live: boolean, onClick: () => void) => (
    <div style={ROW}>
      <button type="button" onClick={onClick} style={{
        width: '100%', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto 14px', alignItems: 'center', columnGap: 12,
        border: 0, background: 'transparent', padding: 0, cursor: 'pointer', textAlign: 'left', color: CC3.ink, fontFamily: 'inherit',
      }}>
        <span style={{ minWidth: 0 }}>
          <span style={NAME}>{label}</span>
          <span style={LINE2}>{sub}</span>
        </span>
        {status(live)}
        <ChevronRight size={14} style={{ flexShrink: 0 }} color="var(--cc3-faint)" aria-hidden />
      </button>
    </div>
  );

  return (
    <ListPanel title="Get the app" side="clbhouz.co.uk/get">
      {row('App Store', links?.app_store_url ? strip(links.app_store_url) : '', true, () => openEditor('app'))}
      {row('Google Play',
        links?.play_store_url ? strip(links.play_store_url) : 'The download page uses the default Play link.',
        !!links?.play_store_url, () => openEditor('play'))}
      {row('Everything else', 'clbhouz.co.uk', true, () => window.open('https://clbhouz.co.uk', '_blank', 'noopener'))}
      <div style={{ padding: '10px 14px 8px', borderTop: `1px solid ${CC3.hair}`, fontSize: 11, color: CC3.faint, lineHeight: 1.35 }}>
        The QR code and every invite link send phones to the right store from here.
      </div>

      <Sheet open={editing !== null} onClose={() => setEditing(null)} label={editing === 'app' ? 'App Store' : 'Google Play'}>
        <h2 style={{ margin: '18px 0 0', ...SECTION_TITLE }}>{editing === 'app' ? 'App Store' : 'Google Play'}</h2>
        <input
          type="url"
          inputMode="url"
          placeholder="https://"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(null); }}
          aria-label="Store link"
          style={{
            marginTop: 14, width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 10,
            border: `1px solid ${t.line}`, background: t.canvas, color: t.ink, fontFamily: 'inherit', fontSize: 14,
          }}
        />
        {error ? <div style={{ marginTop: 8, fontSize: 12.5, color: t.dangerText }}>{error}</div> : null}
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            onClick={() => {
              const key = editing === 'app' ? 'app_download_url' : 'play_store_url';
              void setConfig(key, value.trim()).then((ok) => {
                if (ok) setEditing(null);
                else setError('The link was refused. It must be an https:// store link.');
              });
            }}
            style={{ height: 48, borderRadius: 12, border: 0, background: t.ink, color: t.surface, fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Save
          </button>
          {editing === 'play' && links?.play_store_url ? (
            <button
              type="button"
              onClick={() => void remove()}
              style={{ height: 44, borderRadius: 12, border: `1px solid ${t.dangerSoft}`, background: 'transparent', color: t.dangerText, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Remove
            </button>
          ) : null}
        </div>
      </Sheet>
    </ListPanel>
  );
}

/* ─── 7. This device (every role) ─── */

function ThisDevicePanel({ role, userId }: { role: string; userId: string | undefined }) {
  const location = useLocation();
  const qc = useQueryClient();
  const [pillsVisible, setPillsVisible] = useAdminPillVisibility();
  const [perfEnabled, setPerfEnabled] = useState(() => isPerfEnabled());
  const [audioEnabled, setAudioEnabled] = useState(() => audioDebugEnabled());
  const [diagSheet, setDiagSheet] = useState<string | null>(null);

  useEffect(() => subscribePerfLive(() => setPerfEnabled(isPerfEnabled())), []);
  useEffect(() => subscribeAudioDebugEnabled(() => setAudioEnabled(audioDebugEnabled())), []);

  const buildStamp = typeof __BUILD_STAMP__ === 'string' ? __BUILD_STAMP__ : null;
  const diagnostics = () => [
    'clbhouz diagnostics',
    `build: ${typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'unknown'}`,
    `built: ${buildStamp ?? 'unknown'}`,
    `shell: ${shellLabel()}`,
    `user: ${userId ?? ''}`,
    `role: ${role}`,
    `route: ${location.pathname}`,
    `time: ${new Date().toISOString()}`,
    `ua: ${navigator.userAgent}`,
  ].join('\n');

  const copyDiagnostics = async () => {
    const text = diagnostics();
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Diagnostics copied');
    } catch {
      // Clipboard refused: show the text in a sheet with a select-all textarea.
      setDiagSheet(text);
    }
  };

  const clearCached = async () => {
    await removePersistedQueryCache();
    qc.clear();
    window.location.reload();
  };

  const deviceRow = (label: string, sub: string, checked: boolean, onChange: () => void) => (
    <div style={{ ...ROW, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
      <span style={{ minWidth: 0 }}>
        <span style={NAME}>{label}</span>
        <span style={LINE2}>{sub}</span>
      </span>
      <Switch checked={checked} label={label} onChange={onChange} />
    </div>
  );

  return (
    <ListPanel title="This device" side="only affects this phone">
      {deviceRow('Video debug pills', 'The floating DBG and BOOT buttons.', pillsVisible, () => setPillsVisible(!pillsVisible))}
      {deviceRow('Performance logging', 'Timing and trace lines in the console.', perfEnabled, () => setPerfLive(!perfEnabled))}
      {deviceRow('Audio debug', 'The AUDIO pill, heartbeats and mute tracing.', audioEnabled, () => setAudioDebugEnabled(!audioEnabled))}
      <div style={{ ...ROW, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
        <button type="button" onClick={() => void copyDiagnostics()} style={SMALL_BTN}>Copy diagnostics</button>
        <button type="button" onClick={() => void clearCached()} style={SMALL_BTN}>Clear cached data</button>
      </div>
      <div style={{ ...ROW, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8 }}>
        {[
          { label: 'Build', value: typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'dev' },
          { label: 'Shell', value: shellLabel() },
          { label: 'Deployed', value: formatAgo(buildStamp, { suffix: true }) },
        ].map((f) => (
          <div key={f.label} style={{ minWidth: 0 }}>
            <div style={MINI}>{f.label}</div>
            <div style={{ marginTop: 3, fontSize: 13, fontWeight: 700, ...WRAP }}>{f.value}</div>
          </div>
        ))}
      </div>

      <Sheet open={diagSheet !== null} onClose={() => setDiagSheet(null)} label="Diagnostics">
        <h2 style={{ margin: '18px 0 0', ...SECTION_TITLE }}>Diagnostics</h2>
        <textarea
          readOnly
          rows={9}
          value={diagSheet ?? ''}
          onFocus={(e) => e.target.select()}
          aria-label="Diagnostics text"
          style={{
            marginTop: 14, width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 10,
            border: `1px solid ${t.line}`, background: t.canvas, color: t.ink, fontFamily: DIAG_FONT,
            fontSize: 12, lineHeight: 1.5, resize: 'none',
          }}
        />
      </Sheet>
    </ListPanel>
  );
}

/* ─── the page ─── */

export default function SettingsPage() {
  const { role } = usePanelRole();
  const { user } = useSupabaseSession();
  const can = panelCan(role);
  const settings = useAdminSettings(role);
  const safeRole = role === 'full' || role === 'limited' ? role : 'moderator';

  return (
    <div style={{
      padding: '10px 12px 28px', display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 720, margin: '0 auto',
      minWidth: 0, lineHeight: 'normal', color: CC3.ink, ...NUM,
    }}>
      <YouPanel role={safeRole} />
      {can.manageAdmins ? (
        <>
          <MaintenancePanel settings={settings} setConfig={settings.setConfig} viewerId={user?.id} />
          <TeamPanel settings={settings} setStaff={settings.setStaff} viewerId={user?.id} />
          <GetTheAppPanel settings={settings} setConfig={settings.setConfig} />
        </>
      ) : null}
      <ThisDevicePanel role={role} userId={user?.id} />
    </div>
  );
}
