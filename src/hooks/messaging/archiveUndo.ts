/**
 * Brief 159 §3d — the "Conversation archived" toast with Undo, shared by the
 * inbox row sheet and Details. Undo calls msg_set_archive false.
 */
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';

export function showArchivedToast(opts: {
  conversationId: string;
  actorType: string;
  actorId: string;
  labels: { archived: string; undo: string };
  onUndone?: () => void;
}): void {
  toast(opts.labels.archived, {
    action: {
      label: opts.labels.undo,
      onClick: () => { void undoArchive(opts); },
    },
  });
}

export async function undoArchive(opts: {
  conversationId: string;
  actorType: string;
  actorId: string;
  onUndone?: () => void;
}): Promise<boolean> {
  const { error } = await supabase.rpc('msg_set_archive', {
    p_conversation_id: opts.conversationId,
    p_as_actor_type: opts.actorType,
    p_as_actor_id: opts.actorId,
    p_archived: false,
  });
  if (error) { toast.error('Could not update archive'); return false; }
  opts.onUndone?.();
  return true;
}
