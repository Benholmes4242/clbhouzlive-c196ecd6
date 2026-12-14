/** The one confirm for deleting a business, shared by Edit business Settings,
 * My businesses and the rejected-listing card.
 * Brief 204 §4: dark canon. A centred card 24px from each side over a 55%
 * scrim, the business named in the title, then two full-width 46px pills:
 * the red "Delete business" first, "Cancel" outlined under it. Behaviour is
 * unchanged. */
import type { CSSProperties } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useDeleteBusiness } from '@/hooks/useDeleteBusiness';
import { useState } from 'react';

interface DeleteBusinessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId: string;
  businessName: string;
  userId: string;
}

const INK = '#F8FAFC';
const CARD: CSSProperties = { width: 'calc(100% - 48px)', maxWidth: 472, display: 'block', background: '#0A0A0C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 22, padding: 20, color: INK, boxShadow: 'none', textAlign: 'left' };
const TITLE_STYLE: CSSProperties = { margin: 0, fontSize: 20, fontWeight: 700, lineHeight: 1.25, letterSpacing: 0, color: INK };
const BODY: CSSProperties = { margin: '8px 0 0', fontSize: 14, lineHeight: 1.45, color: 'rgba(248,250,252,0.62)' };
const PILL: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: 46, margin: 0, padding: '0 18px', borderRadius: 999, fontSize: 14.5, fontWeight: 600, boxShadow: 'none' };
const DELETE: CSSProperties = { ...PILL, marginTop: 18, background: '#FF6B60', color: '#0B0B0D', border: 0 };
const CANCEL: CSSProperties = { ...PILL, marginTop: 12, background: 'transparent', color: INK, border: '1px solid rgba(255,255,255,0.18)' };

export function DeleteBusinessDialog({
  open,
  onOpenChange,
  businessId,
  businessName,
  userId,
}: DeleteBusinessDialogProps) {
  const { mutate: deleteBusiness, isPending } = useDeleteBusiness();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (isDeleting || isPending) return;
    // Close FIRST so Radix runs its exit cycle before invalidations evict
    // this card (and unmount the dialog host). Otherwise pointer-events:none
    // leaks onto <body> and freezes the app.
    setIsDeleting(true);
    onOpenChange(false);
    await new Promise((r) => setTimeout(r, 300));
    deleteBusiness({ businessId, userId });
    // No need to reset isDeleting — host will unmount on success; on failure
    // the hook surfaces its own toast and the card remains for retry.
  };

  const busy = isPending || isDeleting;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent data-testid="delete-business-dialog" overlayClassName="bg-black/[0.55]" style={CARD}>
        <AlertDialogTitle style={TITLE_STYLE}>Delete {businessName}?</AlertDialogTitle>
        <AlertDialogDescription style={BODY}>
          This removes {businessName} from clbhouz, with its posts, followers, likes and team. It can{"'"}t be undone.
        </AlertDialogDescription>
        <AlertDialogAction onClick={handleDelete} disabled={busy} style={DELETE}>
          Delete business
        </AlertDialogAction>
        <AlertDialogCancel disabled={busy} style={CANCEL}>Cancel</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
  );
}
