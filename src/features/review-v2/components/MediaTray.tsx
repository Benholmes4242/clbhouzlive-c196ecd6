/**
 * MediaTray — horizontal strip of thumbnails + add button.
 * Enforces the 10-item ceiling and shows per-item status.
 */

import React, { useRef } from 'react';
import { Plus, X, Check, Loader2, AlertCircle, Camera, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RV2, REVIEW_V2_LIMITS } from '../tokens';
import { Button } from '@/components/ui/button';
import { ReviewMediaPreview } from './ReviewMediaPreview';
import { mediaUploadSummary, mediaCountKey } from '../lib/mediaUploadSummary';
import type { MediaItem } from '../types';
import { wizardTileSize } from '@/features/post-v2/lib/wizardTileRules';

interface Props {
  items: MediaItem[];
  onPick: (files: File[]) => void;
  onRemove: (id: string) => void;
  onRetry?: (id: string) => void;
  pickerError?: string | null;
  onClearError?: () => void;
  disabled?: boolean;
  /** 'step1' = BRIEF_REVIEW_STEP_ONE §4: 88px tiles, add tile after them, an
   *  88px dashed Add while empty with `emptyAside` beside it. Default unchanged. */
  appearance?: 'default' | 'step1';
  /** Step 1 only: the hole chip drawn on a tile (null for none). */
  renderChip?: (item: MediaItem) => React.ReactNode;
  emptyAside?: React.ReactNode;
  onOpen?: (index: number) => void;
}

export function MediaTray({
  items,
  onPick,
  onRemove,
  onRetry,
  pickerError,
  onClearError,
  disabled,
  appearance = 'default',
  renderChip,
  emptyAside,
  onOpen,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { t } = useTranslation('courses');

  const batch = mediaUploadSummary(items);
  const remaining = REVIEW_V2_LIMITS.MAX_MEDIA - items.length;
  const canAdd = remaining > 0 && !disabled;
  /** Decides the add control's presentation — the only switch. */
  const empty = items.length === 0;
  const step1 = appearance === 'step1';
  const dashed = '1.5px dashed rgba(255,255,255,0.22)';
  const step1Add = canAdd ? (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      aria-label="Add photo or video"
      data-step1-add={empty ? 'empty' : 'more'}
      style={{
        width: empty ? 88 : 56, height: 88, flexShrink: 0, borderRadius: 14, border: dashed,
        background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: 6, cursor: 'pointer', padding: 0,
      }}
    >
      <Plus size={empty ? 20 : 18} strokeWidth={2} color={empty ? '#F8FAFC' : 'rgba(248,250,252,0.62)'} />
      {empty && <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(248,250,252,0.62)' }}>Add</span>}
    </button>
  ) : null;

  if (step1) {
    // Brief 130 §2.4: add tile last, one percentage on the batch line and never
    // a done-of-total beside it. Brief 175 §1: with items, tiles and the Add
    // tile take the post wizard's own geometry (wizardTileSize); the empty
    // state keeps the CSS-owned 92×116 Add.
    const fresh = items.filter(i => !i.isExisting && i.status !== 'existing');
    const kindKey = mediaCountKey(fresh.length ? fresh : items).replace('summary', '');
    const uploadingKey = kindKey === 'Mixed' ? 'uploadingMixed' : kindKey.startsWith('Video') ? 'uploadingVideos' : 'uploadingPhotos';
    const addTile = canAdd ? (
      <button type="button" className="rw-add" onClick={() => inputRef.current?.click()} aria-label="Add photo or video" data-step1-add={empty ? 'empty' : 'more'}
        style={empty ? undefined : { width: items.length === 1 ? 110 : 120, height: items.length === 1 ? 360 : 300, borderRadius: 18, border: dashed, gap: 6, color: 'rgba(248,250,252,.72)' }}>
        {empty ? <b aria-hidden>+</b> : <Plus size={22} aria-hidden />}
        <span style={empty ? undefined : { fontSize: 13, fontWeight: 600, letterSpacing: 0, textTransform: 'none', color: 'rgba(248,250,252,.72)' }}>{t('review.wizard.stepOne.addTile')}</span>
      </button>
    ) : null;
    return (
      <div data-review-media>
        <div className="rw-media">
          {empty ? (
            <div className="rw-media-empty">{addTile}{emptyAside ? <div className="rw-media-empty-hint">{emptyAside}</div> : null}</div>
          ) : (
            <div className="rw-strip" data-review-strip style={{ gap: 10 }}>
              {items.map((it, index) => (
                <div key={it.id} className="rw-tile" style={{ ...wizardTileSize({ naturalWidth: it.width ?? undefined, naturalHeight: it.height ?? undefined }, items.length), borderRadius: 18 }} data-tile-status={it.analysing ? 'analysing' : it.status}
                  role="button" tabIndex={0} aria-label={`View ${it.type === 'video' ? 'video' : 'photo'} ${items.slice(0, index + 1).filter(item => item.type === it.type).length}`}
                  onClick={() => onOpen?.(index)} onKeyDown={e => { if (e.target !== e.currentTarget) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen?.(index); } }}>
                  <ReviewMediaPreview {...it} />
                  {it.type === 'video' && it.durationSeconds != null && <span className="rw-duration">{Math.floor(it.durationSeconds / 60)}:{String(Math.floor(it.durationSeconds % 60)).padStart(2, '0')}</span>}
                  {it.type === 'video' && <span className="rw-play" aria-hidden><Play size={12} fill="currentColor" strokeWidth={0} /></span>}
                  {it.analysing ? <div className="rw-tile-overlay" aria-label="Preparing"><Loader2 size={18} className="motion-safe:animate-spin" /></div>
                    : it.status === 'uploading' ? <div className="rw-tile-overlay" role="progressbar" aria-label="Upload progress" aria-valuenow={Math.round(it.progress)} aria-valuemin={0} aria-valuemax={100}>
                      <svg className="rw-tile-ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20.5" strokeWidth="3" fill="none" stroke="rgba(255,255,255,0.22)" /><circle cx="22" cy="22" r="20.5" strokeWidth="3" fill="none" stroke="#F8FAFC" strokeLinecap="round" strokeDasharray={2 * Math.PI * 20.5} strokeDashoffset={2 * Math.PI * 20.5 * (1 - Math.max(0, Math.min(100, it.progress)) / 100)} transform="rotate(-90 22 22)" /></svg>
                      <span className="rw-tile-percent">{Math.round(it.progress)}%</span>
                    </div>
                    : it.status === 'pending' ? <div className="rw-tile-overlay"><span className="rw-tile-word">Waiting</span></div>
                    : it.status === 'failed' ? <button type="button" onClick={e => { e.stopPropagation(); onRetry?.(it.id); }} aria-label="Retry upload" className="rw-tile-overlay" data-failed="true"><span className="rw-tile-word">Retry</span></button>
                    : null}
                  {renderChip ? <span onClick={e => e.stopPropagation()}>{renderChip(it)}</span> : null}
                  <button type="button" className="rw-remove" onClick={e => { e.stopPropagation(); onRemove(it.id); }} aria-label="Remove"><X strokeWidth={2.6} /></button>
                </div>
              ))}
              {addTile}
            </div>
          )}
        </div>
        {batch.total > 0 && <div className="rw-batch" aria-live="polite" data-review-batch>
          {batch.active ? <><div className="rw-batch-row"><span>{t(`review.wizard.stepOne.${uploadingKey}`, { count: batch.total })}</span><span>{batch.percent}%</span></div><div className="rw-batch-track"><div style={{ width: `${batch.percent}%` }} /></div><p>{t('review.wizard.stepOne.uploadingBody')}</p></>
            : batch.failed ? <div className="rw-batch-failed">{batch.failed} couldn't upload. Tap a red tile to retry.</div>
            : <div className="rw-batch-done"><i aria-hidden />{t('review.wizard.stepOne.allUploaded', { count: batch.total })}</div>}
        </div>}
        {pickerError && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '10px 16px 0', padding: '8px 10px', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, color: '#F8FAFC', fontSize: 13 }}>
            <AlertCircle size={14} color="#FF6B6B" />
            <span style={{ flex: 1 }}>{pickerError}</span>
            {onClearError && <button type="button" onClick={onClearError} aria-label="Dismiss" style={{ background: 'transparent', border: 'none', color: 'rgba(248,250,252,0.62)', cursor: 'pointer', padding: 0 }}><X size={14} /></button>}
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length) onPick(files); e.target.value = ''; }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div
        style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          paddingBottom: 2,
          scrollbarWidth: 'none',
        }}
      >
        {/* ONE add control, two presentations: while the tray is empty it is a
            full-width row (an empty strip is a strip of nothing, so the width is
            free — ~5x the tap area at the same 72px height); from the first item
            on it is the 72px square at the FRONT of the strip, so it is never
            parked past the right edge of the screen. Same onClick, same
            hidden input, same aria-label. Items follow it in the order chosen. */}
        {step1 && empty && step1Add}
        {step1 && empty && emptyAside ? (
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8 }}>{emptyAside}</div>
        ) : null}
        {!step1 && canAdd && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-label="Add photo or video"
            style={
              empty
                ? {
                    width: '100%',
                    borderRadius: 14,
                    border: `1.5px dashed ${RV2.hairlineStrong}`,
                    background: RV2.ghost,
                    padding: '15px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }
                : {
                    width: 72,
                    height: 72,
                    flexShrink: 0,
                    borderRadius: 12,
                    border: `1.5px dashed ${RV2.hairlineStrong}`,
                    background: RV2.ghost,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    color: RV2.secondary,
                    cursor: 'pointer',
                  }
            }
          >
            {empty ? (
              <>
                <span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 11,
                    flex: 'none',
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(255,255,255,0.07)',
                    color: RV2.ink,
                  }}
                >
                  <Camera size={20} />
                </span>
                <span style={{ flex: 1, minWidth: 0, display: 'block' }}>
                  <span style={{ display: 'block', fontSize: 14, fontWeight: 600, color: RV2.ink }}>
                    {t('review.wizard.step2.mediaEmptyTitle')}
                  </span>
                  <span style={{ display: 'block', marginTop: 2, fontSize: 11.5, color: RV2.secondary }}>
                    {t('review.wizard.step2.mediaEmptySub', { count: REVIEW_V2_LIMITS.MAX_MEDIA })}
                  </span>
                </span>
              </>
            ) : (
              <>
                <Plus size={20} strokeWidth={2} />
                <span style={{ /* CAPS ACTION (§5), floor 11. */ fontSize: 11, fontWeight: 700, letterSpacing: '0.10em', textTransform: 'uppercase' }}>
                  Add
                </span>
              </>
            )}
          </button>
        )}

        {items.map((it) => (
          <div
            key={it.id}
            style={{
              position: 'relative',
              width: step1 ? 88 : 72,
              height: step1 ? 88 : 72,
              borderRadius: step1 ? 14 : 12,
              overflow: 'hidden',
              background: RV2.ghost,
              flexShrink: 0,
              border: step1 ? 'none' : `1px solid ${RV2.hairline}`,
            }}
          >
            <ReviewMediaPreview {...it} />
            {step1 && renderChip ? renderChip(it) : null}
            {it.type === 'video' && it.durationSeconds != null && <span className="review-upload-duration">{Math.floor(it.durationSeconds / 60)}:{String(Math.floor(it.durationSeconds % 60)).padStart(2, '0')}</span>}
            {it.analysing ? <div className="review-upload-overlay" aria-label="Preparing"><Loader2 size={18} className="motion-safe:animate-spin" /></div>
              : it.status === 'uploading' ? <div className="review-upload-overlay" role="progressbar" aria-label="Upload progress" aria-valuenow={Math.round(it.progress)} aria-valuemin={0} aria-valuemax={100}>
                <svg className="review-upload-ring" viewBox="0 0 36 36"><circle className="review-upload-ring-track" cx="18" cy="18" r="15.25" strokeWidth="2.5" fill="none" /><circle className="review-upload-ring-fill" cx="18" cy="18" r="15.25" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeDasharray={2 * Math.PI * 15.25} strokeDashoffset={2 * Math.PI * 15.25 * (1 - Math.max(0, Math.min(100, it.progress)) / 100)} transform="rotate(-90 18 18)" /></svg>
                <span className="review-upload-percent">{Math.round(it.progress)}<span className="review-upload-percent-sign">%</span></span>
              </div> : it.status === 'pending' ? <div className="review-upload-overlay"><span className="review-upload-waiting">Waiting</span></div>
              : it.status === 'failed' ? <Button variant="ghost" type="button" onClick={() => onRetry?.(it.id)} aria-label="Retry upload" className="review-upload-overlay review-upload-failed">Retry</Button>
              : it.status === 'uploaded' || it.status === 'ready' ? <span className="review-upload-tick" aria-label="Uploaded"><Check size={11} strokeWidth={3.2} /></span> : null}

            <button
              type="button"
              onClick={() => onRemove(it.id)}
              aria-label="Remove"
              style={{
                position: 'absolute',
                top: 4,
                right: 4,
                width: 20,
                height: 20,
                borderRadius: '50%',
                border: 'none',
                background: 'rgba(0,0,0,0.6)',
                color: RV2.onDark,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <X size={12} />
            </button>
          </div>
        ))}
        {step1 && !empty && step1Add}
      </div>

      {batch.total > 0 && <div className="review-upload-batch" aria-live="polite">
        {batch.active ? <><div className="review-upload-batch-row"><b>{batch.uploaded} of {batch.total} uploaded</b><span>{batch.percent}%</span></div><div className="review-upload-batch-track"><div style={{ width: `${batch.percent}%` }} /></div><p>Keep writing. Uploads carry on in the background, and you can post before they finish.</p></>
          : batch.failed ? <div className="review-upload-batch-failed">{batch.failed} couldn't upload. Tap a red tile to retry.</div>
          : <div className="review-upload-batch-done">{batch.total === 1 ? 'Uploaded' : `All ${batch.total} uploaded`}</div>}
      </div>}
      {pickerError && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 10px',
            background: 'rgba(247,147,30,0.08)',
            border: `1px solid ${RV2.hairline}`,
            borderRadius: 10,
            color: RV2.ink,
            fontSize: 13,
          }}
        >
          <AlertCircle size={14} color={RV2.amber} />
          <span style={{ flex: 1 }}>{pickerError}</span>
          {onClearError && (
            <button
              type="button"
              onClick={onClearError}
              aria-label="Dismiss"
              style={{
                background: 'transparent',
                border: 'none',
                color: RV2.secondary,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onPick(files);
          e.target.value = '';
        }}
      />
    </div>
  );
}
