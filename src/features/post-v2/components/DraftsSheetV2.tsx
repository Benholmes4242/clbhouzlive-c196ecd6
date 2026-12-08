/** Brief 128 list presentation: one batched draft-media read, independent of
 * draft restoration/writes. Remote video thumbs reuse posters or first frames. */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil, Trash2 } from 'lucide-react';
import BottomSheet from './BottomSheet';
import { formatRelativeMonths as relativeTime } from '@/i18n/format';
import { stripMentionMarkup } from '@/lib/mentions/format';
import type { DraftRow } from '../hooks/useDrafts';
import type { ActiveActor } from '@/types/actor';
import { shortCourseName } from '../lib/golfPostRules';
import { readDraftPreviews, type DraftPreview } from '../lib/draftPreviewReads';
import { extractPoster } from '../lib/videoPoster';

function DraftThumb({ preview, id }: { preview?: DraftPreview; id: string }) {
  const [frame, setFrame] = useState<string | null>(null);
  useEffect(() => {
    setFrame(null);
    if (!preview || preview.url || preview.first.media_type !== 'video') return;
    let live = true;
    void extractPoster(`draft:${id}`, preview.first.media_url, .1).then(url => { if (live) setFrame(url); });
    return () => { live = false; };
  }, [id, preview]);
  const url = preview?.url ?? frame;
  return <span className="pw-draft-thumb">{url && <img src={url} alt="" />}{preview && <span className="pw-draft-count">{preview.count}</span>}</span>;
}
interface Props { open: boolean; onClose: () => void; drafts: DraftRow[]; onRestore: (d: DraftRow) => void; onDelete: (id: string) => void; actors?: readonly ActiveActor[] }
export default function DraftsSheetV2({ open, onClose, drafts, onRestore, onDelete, actors = [] }: Props) {
  const { t } = useTranslation('composer');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Record<string, DraftPreview>>({});
  const ids = drafts.map(d => d.id).join(',');
  useEffect(() => {
    if (!open) return;
    let live = true; setPreviews({});
    void readDraftPreviews(ids ? ids.split(',') : []).then(rows => { if (live) setPreviews(rows); }).catch(() => { if (live) setPreviews({}); });
    return () => { live = false; };
  }, [open, ids]);
  return <BottomSheet open={open} title="Drafts" onClose={onClose} fullHeight surfaceClassName="pw128-sheet pw134-sheet">
    {!drafts.length ? <div className="pw-drafts" style={{ textAlign: 'center', paddingTop: 32 }}><Pencil size={22}/><h3>Nothing saved yet</h3><p className="pw-sharing-copy">Close a post mid-write and we'll offer to keep it here - ready when you are.</p></div> : <div className="pw-drafts">{drafts.map(d => {
      const business = d.actor_type === 'business' ? actors.find(a => a.type === 'business' && a.id === d.actor_id)?.name : null;
      const text = stripMentionMarkup(d.content ?? '');
      const sub = [relativeTime(d.updated_at), d.course_name ? shortCourseName(d.course_name) : null, business ? `as ${business}` : null].filter(Boolean).join(' · ');
      return <div className="pw-draft-row" key={d.id}><button type="button" className="pw-draft-open" onClick={() => { onRestore(d); onClose(); }}><DraftThumb id={d.id} preview={previews[d.id]}/><span className="pw-draft-text"><b data-empty={!text}>{text || 'No words yet'}</b><small>{sub}</small></span></button><button type="button" className="pw-draft-delete" aria-label="Delete draft" onClick={() => setConfirmId(d.id)}><Trash2 size={16}/></button></div>;
    })}<p className="pw-sharing-copy" style={{ textAlign: 'center', marginTop: 16 }}>{t('drafts.footerNote')}</p></div>}
    {confirmId && <div className="pw-draft-confirm"><div className="pw-card"><h3>Delete this draft?</h3><p className="pw-sharing-copy">This can't be undone.</p><div className="pw-shot-foot"><button type="button" className="pw-pill pw-pill-outline" onClick={() => setConfirmId(null)}>Cancel</button><button type="button" className="pw-pill" onClick={() => { const id = confirmId; if (!id) return; setConfirmId(null); onDelete(id); }}>Delete</button></div></div></div>}
  </BottomSheet>;
}
