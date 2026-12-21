/** Brief 241 — a video in a thread. The same frame, size rules, corner radius
 * and states (uploading, failed with tap to retry) as MessageImage. It shows
 * the poster through the existing signed-URL hook (a plain dark tile when
 * there is none), a centred play glyph and the duration bottom left in the
 * app's glass badge. Tapping opens the fullscreen viewer; nothing plays here. */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, RotateCcw } from 'lucide-react';
import { MSG } from '@/features/messaging-dark/tokens';
import { useSignedUrl } from '@/hooks/messaging/useSignedUrl';
import { GlassBadge } from '@/components/media/GlassDurationBadge';
import { formatDuration } from '@/features/watch-v2/utils/formatDuration';
import { MESSAGE_VIDEO_TOO_LARGE_LINE, isVideoTooLarge } from '@/hooks/messaging/messageVideo';
import type { MessageAttachment } from '@/types/messaging';

interface Props {
  attachment: MessageAttachment;
  /** Fires when the user taps the video. Parent opens the shared viewer. */
  onOpen?: () => void;
  /** The bubble radius rule (CSS border-radius). */
  radius?: string;
  /** Tapping a failed video retries. */
  onRetry?: () => void;
}

const MAX_W = 240;
const MAX_H = 320;
const RADIUS = '20px';
const TILE = '#16161A';
/* The box takes its width from MAX_W (a photo takes it from the picture in flow;
   here everything is laid over the tile, so the tile must size itself). */

export const MessageVideo: React.FC<Props> = ({ attachment, onOpen, radius = RADIUS, onRetry }) => {
  const { t } = useTranslation('messaging');
  const { url: posterUrl } = useSignedUrl(attachment.poster || null);
  const [posterError, setPosterError] = useState(false);

  const uploading = attachment.uploadStatus === 'uploading';
  const failed = attachment.uploadStatus === 'failed';
  const tooLarge = failed && isVideoTooLarge(attachment.size);
  const w = attachment.w ?? undefined;
  const h = attachment.h ?? undefined;
  const duration = formatDuration(attachment.duration ?? null);
  const canOpen = !uploading && !failed && !!(attachment.path || attachment.localUrl);
  const fill: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: radius };

  return (
    <div
      data-testid="message-video"
      data-video-state={failed ? 'failed' : uploading ? 'uploading' : 'ready'}
      role={canOpen ? 'button' : undefined}
      tabIndex={canOpen ? 0 : undefined}
      aria-label={canOpen ? t('a11y.playVideo', { defaultValue: 'Play video' }) : undefined}
      style={{
        position: 'relative', width: MAX_W, maxWidth: '100%', maxHeight: MAX_H, borderRadius: radius, overflow: 'hidden',
        background: TILE, aspectRatio: w && h ? `${w} / ${h}` : '4 / 3', cursor: canOpen ? 'pointer' : 'default',
      }}
      onClick={() => { if (canOpen) onOpen?.(); }}
      onKeyDown={(e) => { if (canOpen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen?.(); } }}
    >
      {posterUrl && !posterError ? (
        <img data-testid="message-video-poster" src={posterUrl} alt="" draggable={false} onError={() => setPosterError(true)} style={fill} />
      ) : attachment.localUrl ? (
        /* Your own video before it is sent: its first frame, never playing here. */
        <video data-testid="message-video-local" src={`${attachment.localUrl}#t=0.1`} muted playsInline preload="metadata" style={{ ...fill, pointerEvents: 'none' }} />
      ) : null}

      {!uploading && !failed ? (
        <span
          data-testid="message-video-play"
          aria-hidden="true"
          style={{ position: 'absolute', left: '50%', top: '50%', width: 44, height: 44, margin: '-22px 0 0 -22px', borderRadius: 22, background: 'rgba(10,10,12,0.55)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}
        >
          <Play size={20} fill="#FFFFFF" style={{ marginLeft: 2 }} />
        </span>
      ) : null}

      {duration ? (
        <GlassBadge style={{ position: 'absolute', left: 6, bottom: 6, right: 'auto', top: 'auto' }}>
          <span data-testid="message-video-duration">{duration}</span>
        </GlassBadge>
      ) : null}

      {uploading ? (
        <div
          data-testid="message-video-uploading"
          style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,10,12,0.45)', borderRadius: radius }}
        >
          <span
            className="msg-spin"
            style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid rgba(248,250,252,0.28)', borderTopColor: MSG.INK, boxSizing: 'border-box' }}
          />
        </div>
      ) : null}

      {failed ? (
        <div
          data-testid="message-video-failed"
          style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', justifyContent: 'center', background: 'rgba(10,10,12,0.45)', borderRadius: radius, padding: 12, boxSizing: 'border-box' }}
        >
          <button
            type="button"
            aria-label={t('action.retrySend', { defaultValue: 'Retry send' })}
            className="active:opacity-60"
            onClick={(e) => { e.stopPropagation(); onRetry?.(); }}
            style={{ width: 44, height: 44, borderRadius: 22, border: 'none', background: MSG.DANGER, color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0, flex: 'none' }}
          >
            <RotateCcw size={20} />
          </button>
          {tooLarge ? (
            <span data-testid="message-video-too-large" style={{ color: MSG.INK, fontSize: 12.5, fontWeight: 600, lineHeight: 1.3, textAlign: 'center' }}>
              {MESSAGE_VIDEO_TOO_LARGE_LINE}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default MessageVideo;
