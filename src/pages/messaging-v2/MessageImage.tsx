import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCcw } from 'lucide-react';
import { MSG } from '@/features/messaging-dark/tokens';
import { useSignedUrl } from '@/hooks/messaging/useSignedUrl';
import { Skeleton } from '@/components/ui/skeleton';
import type { MessageAttachment } from '@/types/messaging';

interface Props {
  attachment: MessageAttachment;
  isOutgoing: boolean;
  /** Fires when the user taps the image. Parent opens the shared viewer. */
  onOpen?: (resolvedUrl: string) => void;
  /** Brief 158 — the bubble radius rule (CSS border-radius). */
  radius?: string;
  /** Brief 158 album cell: a fixed box with the photo cropped to cover. */
  cell?: { w: number; h: number };
  /** Brief 158 — tapping a failed photo retries. */
  onRetry?: () => void;
}

const MAX_W = 240;
const MAX_H = 320;
const RADIUS = '20px';

export const MessageImage: React.FC<Props> = ({ attachment, onOpen, radius = RADIUS, cell, onRetry }) => {
  const { t } = useTranslation('messaging');
  const hasLocal = !!attachment.localUrl;
  const { url: signedUrl, loading, error } = useSignedUrl(
    hasLocal ? null : attachment.path,
  );
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const src = attachment.localUrl ?? signedUrl;
  const uploading = attachment.uploadStatus === 'uploading';
  const failed = attachment.uploadStatus === 'failed';

  // Aspect ratio is used ONLY while the image hasn't loaded yet — so the
  // shimmer has a sensible box. Once loaded, we clear it and let the image
  // define its own height (no letterboxing).
  const w = attachment.w ?? undefined;
  const h = attachment.h ?? undefined;
  const placeholderAspect = w && h ? `${w} / ${h}` : '4 / 3';

  const isError = (!hasLocal && (error || imgError)) || (hasLocal && imgError);
  const showPlaceholder = !imgLoaded && !isError;

  return (
    <div
      style={{
        position: 'relative',
        width: cell ? cell.w : '100%',
        height: cell ? cell.h : undefined,
        maxWidth: cell ? undefined : MAX_W,
        maxHeight: MAX_H,
        borderRadius: radius,
        overflow: 'hidden',
        background: isError ? MSG.RAISED : 'transparent',
        aspectRatio: !cell && (showPlaceholder || isError) ? placeholderAspect : undefined,
        cursor: src && !isError ? 'pointer' : 'default',
      }}
      onClick={() => {
        if (src && !isError && !uploading && !failed) onOpen?.(src);
      }}
    >
      {isError ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            color: MSG.INK_3,
            fontSize: 12,
          }}
        >
          {t('error.imageUnavailable', { defaultValue: 'Image unavailable' })}
        </div>
      ) : src ? (
        <img
          src={src}
          alt=""
          onError={() => setImgError(true)}
          onLoad={() => setImgLoaded(true)}
          draggable={false}
          style={{
            display: 'block',
            width: '100%',
            height: cell ? '100%' : 'auto',
            maxHeight: MAX_H,
            objectFit: cell ? 'cover' : 'contain',
            borderRadius: radius,
          }}
        />
      ) : loading ? (
        <Skeleton className="rounded-none" style={{ width: '100%', height: '100%' }} />
      ) : null}

      {showPlaceholder && src ? (
        <Skeleton
          className="rounded-none"
          style={{ position: 'absolute', inset: 0 }}
        />
      ) : null}

      {uploading ? (
        <div
          data-testid="message-image-uploading"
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
          data-testid="message-image-failed"
          style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,10,12,0.45)', borderRadius: radius }}
        >
          <button
            type="button"
            aria-label={t('action.retrySend', { defaultValue: 'Retry send' })}
            className="active:opacity-60"
            onClick={(e) => { e.stopPropagation(); onRetry?.(); }}
            style={{ width: 44, height: 44, borderRadius: 22, border: 'none', background: MSG.DANGER, color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
          >
            <RotateCcw size={20} />
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default MessageImage;
