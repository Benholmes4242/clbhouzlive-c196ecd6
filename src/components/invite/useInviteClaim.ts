/** Silent post-auth attribution runs off the startup path and outside auth callbacks. */
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { claimSavedInvite } from './inviteClaim';
export function useInviteClaim() {
  useEffect(() => {
    let alive = true;
    const pending = new Set<ReturnType<typeof setTimeout>>();
    const schedule = (id?: string) => {
      if (!id) return;
      const timer = setTimeout(() => {
        pending.delete(timer);
        if (!alive) return;
        void supabase.from('user_profiles').select('created_at').eq('id', id).maybeSingle().then(({ data }) => {
          if (alive && data) void claimSavedInvite(id, data.created_at);
        });
      }, 0);
      pending.add(timer);
    };
    void supabase.auth.getSession().then(({ data }) => { if (alive) schedule(data.session?.user.id); }).catch(() => {});
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => schedule(session?.user.id));
    return () => { alive = false; subscription.unsubscribe(); pending.forEach(clearTimeout); };
  }, []);
}
