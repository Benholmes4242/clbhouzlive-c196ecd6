import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { Ban } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/lib/toast';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { Button } from '@/components/ui/button';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { supabase } from '@/integrations/supabase/client';
import { fillMissingFaces } from '@/lib/members/readMemberFaces';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { formatDayMonthShortGB } from '@/i18n/format';
import '@/features/edit-profile/edit-profile-167.css';
import '@/components/settings/settings-169.css';

function blockedDate(iso: string): string {
  try { return formatDayMonthShortGB(iso); } catch { return ''; }
}


type BlockedUserRow = {
  blocked_id: string;
  /** Brief 169 §11: when the block was made, for the row's second line. */
  created_at: string | null;
  user_profiles: {
    id: string;
    username: string | null;
    avatar_url: string | null;
    full_name: string | null;
  } | null;
};

export default function BlockedPage() {
  const { user } = useSupabaseSession();
  const userId = user?.id;
  const queryClient = useQueryClient();

  const { data: blocked = [], isLoading, isError, refetch } = useQuery<BlockedUserRow[]>({
    queryKey: ['blocked-users', userId],
    queryFn: async () => {
      if (!userId) return [];

      // Two queries, deliberately. user_blocks.blocked_id references auth.users,
      // not user_profiles, so no PostgREST embed exists here. See MICRO_BRIEF §0.
      const { data: blocks, error: blocksError } = await supabase
        .from('user_blocks')
        .select('blocked_id, created_at')
        .eq('blocker_id', userId);
      if (blocksError) {
        console.error('[BlockedPage] user_blocks read failed', {
          code: (blocksError as any).code,
          message: blocksError.message,
          details: (blocksError as any).details,
          hint: (blocksError as any).hint,
        });
        throw blocksError;
      }

      const ids = (blocks ?? []).map(b => b.blocked_id).filter(Boolean) as string[];
      const when = new Map((blocks ?? []).map(b => [b.blocked_id, b.created_at ?? null]));
      if (ids.length === 0) return [];

      // user_profiles.id IS the auth.users id (user_profiles_id_fkey -> auth.users),
      // so blocked_id joins directly against it.
      const { data: profiles, error: profilesError } = await supabase
        .from('user_profiles')
        .select('id, username, display_name, profile_photo_url')
        .in('id', ids);
      if (profilesError) {
        console.error('[BlockedPage] user_profiles read failed', {
          code: (profilesError as any).code,
          message: profilesError.message,
          details: (profilesError as any).details,
          hint: (profilesError as any).hint,
        });
        throw profilesError;
      }

      // Unconnected public members come from public_profiles (see readMemberFaces).
      const byId = new Map((await fillMissingFaces(profiles, ids)).map(p => [p.id, p]));

      // A missing profile must NOT drop the row — the block still exists and
      // must stay unblockable. Falls through to the 'Unknown' render branch.
      return ids.map<BlockedUserRow>(id => {
        const p = byId.get(id);
        return {
          blocked_id: id,
          created_at: when.get(id) ?? null,
          user_profiles: p
            ? {
                id: p.id,
                username: p.username ?? null,
                avatar_url: p.profile_photo_url ?? null,
                full_name: p.display_name ?? null,
              }
            : null,
        };
      });
    },
    enabled: !!userId,
  });

  const handleUnblock = async (blockedId: string) => {
    try {
      const { error } = await supabase
        .from('user_blocks')
        .delete()
        .eq('blocker_id', userId!)
        .eq('blocked_id', blockedId);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ['blocked-users', userId] });
      toast.success('User has been unblocked.');
    } catch (e) {
      console.error('[BlockedPage] unblock failed', {
        code: (e as any)?.code,
        message: (e as any)?.message,
        details: (e as any)?.details,
        hint: (e as any)?.hint,
      });
      toast.error('Could not unblock user.');
    }
  };


  return (
    <ManagePageShell title="Blocked">
      <div className="s9 s9-page" data-ep-settings="" data-testid="s9-blocked">
        {isLoading ? (
          <div className="ep7-tile" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className="s9-person">
                <div className="ep7-sk" style={{ width: 40, height: 40, borderRadius: 12, flex: 'none' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ep7-sk" style={{ height: 14, width: 128 }} />
                  <div className="ep7-sk" style={{ height: 12, width: 80, marginTop: 6 }} />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
            <p className="text-[15px] font-medium text-foreground">Couldn't load blocked users</p>
            <p className="text-[13px]" style={{ color: A.MUTE }}>Check your connection and try again.</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
          </div>
        ) : blocked.length === 0 ? (
          <div className="s9-empty" data-testid="s9-blocked-empty">
            <div className="s9-empty-ic"><Ban size={15} strokeWidth={2} aria-hidden="true" /></div>
            <b>No one blocked</b>
            <span>Golfers you block will show here.</span>
          </div>
        ) : (
          <div className="ep7-tile">
            {blocked.map((item) => {
              const p = item.user_profiles;
              const date = item.created_at ? blockedDate(item.created_at) : '';
              const second = [p?.username ? `@${p.username}` : '', date ? `blocked ${date}` : ''].filter(Boolean).join(' \u00B7 ');
              return (
                <div key={item.blocked_id} className="s9-person">
                  <SquircleAvatar src={p?.avatar_url} alt={p?.full_name || p?.username || ''} userId={item.blocked_id} size={40} hairlineRing />
                  <span className="s9-person-lb">
                    <b><InlineProMemberName userId={item.blocked_id}>{p?.full_name ?? 'Unknown'}</InlineProMemberName></b>
                    {second && <small>{second}</small>}
                  </span>
                  <button type="button" className="s9-ub" onClick={() => handleUnblock(item.blocked_id)}>Unblock</button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ManagePageShell>
  );
}
