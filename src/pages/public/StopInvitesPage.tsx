/** Public capability confirmation: no session/profile reads and no request on load.
 * Only the deliberate action POSTs; server text is never displayed. Email GETs
 * redirect here while mail one-click keeps its independent function URL.
 */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { SUPABASE_URL } from '@/integrations/supabase/client';

type State = 'confirm' | 'stopping' | 'done' | 'expired' | 'failure';

export default function StopInvitesPage() {
  const [params] = useSearchParams();
  const token = params.get('t');
  const valid = z.string().uuid().safeParse(token).success;
  const [state, setState] = useState<State>('confirm');
  const current = valid ? state : 'expired';
  const confirm = current === 'confirm' || current === 'stopping' || current === 'failure';

  async function stop() {
    if (!valid || current === 'stopping') return;
    setState('stopping');
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/invite-optout?t=${encodeURIComponent(token!)}`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'List-Unsubscribe=One-Click',
      });
      if (response.status !== 200) throw new Error('Request failed');
      const result = await response.json();
      if (typeof result?.ok !== 'boolean') throw new Error('Invalid response');
      setState(result.ok ? 'done' : 'expired');
    } catch {
      setState('failure');
    }
  }

  return <main className="stop-invites-page" data-stop-invites-page>
    <style>{`
      .stop-invites-page { background:#0A0A0C; min-height:100dvh; padding:calc(env(safe-area-inset-top,0px) + 48px) 16px 32px; color:#F8FAFC; }
      .stop-invites-column { max-width:420px; margin:0 auto; min-width:0; overflow-wrap:anywhere; }
      .stop-invites-wordmark { font-size:17px; font-weight:700; letter-spacing:-0.02em; margin-bottom:28px; }
      .stop-invites-card { background:#16161A; border:1px solid rgba(255,255,255,0.08); border-radius:16px; padding:20px; }
      .stop-invites-card h1 { margin:0; font-size:21px; font-weight:700; letter-spacing:-0.035em; line-height:1.05; color:#F8FAFC; }
      .stop-invites-body { margin:8px 0 0; font-size:14px; line-height:1.45; color:rgba(248,250,252,0.62); }
      .stop-invites-failure { margin:8px 0 0; display:flex; align-items:flex-start; gap:8px; font-size:13px; line-height:1.45; color:#F0616D; }
      .stop-invites-failure svg { flex-shrink:0; }
      .stop-invites-action { margin-top:20px; height:50px; width:100%; border-radius:999px; background:#F8FAFC; color:#0A0A0C; font-size:15px; font-weight:700; border:0; display:flex; align-items:center; justify-content:center; gap:8px; }
      .stop-invites-action:active { opacity:.75; }
      .stop-invites-spinner { animation:stop-invites-spin 1s linear infinite; }
      @keyframes stop-invites-spin { to { transform:rotate(360deg); } }
      @media (prefers-reduced-motion:reduce) { .stop-invites-spinner { animation:none; } }
    `}</style>
    <div className="stop-invites-column">
      <div className="stop-invites-wordmark">clbhouz</div>
      <section className="stop-invites-card" aria-live="polite">
        <h1>{confirm ? 'Stop invites from clbhouz members?' : current === 'done' ? 'Done' : 'That link has expired'}</h1>
        {confirm && <p className="stop-invites-body">You won't get any more invites to clbhouz from anyone, to this address.</p>}
        {current === 'done' && <p className="stop-invites-body">You won't get any more invites from clbhouz members.</p>}
        {current === 'failure' && <p className="stop-invites-failure" role="alert"><AlertCircle size={16} aria-hidden="true" /><span>Couldn't do that. Check your connection and try again.</span></p>}
        {confirm && <button className="stop-invites-action" disabled={current === 'stopping'} onClick={stop}>
          {current === 'stopping' && <Loader2 size={18} className="stop-invites-spinner" aria-hidden="true" />}
          {current === 'stopping' ? 'Stopping' : current === 'failure' ? 'Try again' : 'Stop invites'}
        </button>}
      </section>
    </div>
  </main>;
}
