import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pause, AlertCircle } from 'lucide-react';
import { useSignedUrl } from '@/hooks/messaging/useSignedUrl';
import type { MessageAttachment } from '@/types/messaging';
import { FIGURE } from '@/lib/tokens/type';
import { MSG } from '@/features/messaging-dark/tokens';

interface Props {
  attachment: MessageAttachment;
  isOutgoing: boolean;
  /** Play/Pause glyph colour on the inverted INK disc. */
  iconColor?: string;
}

const BAR_COUNT = 24;

function formatTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const VoiceNote: React.FC<Props> = ({ attachment, isOutgoing, iconColor = MSG.BLACK }) => {
  const { t } = useTranslation('messaging');
  const hasLocal = !!attachment.localUrl;
  const { url: signedUrl, error } = useSignedUrl(
    hasLocal ? null : attachment.path,
  );
  const src = attachment.localUrl ?? signedUrl;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(attachment.duration ?? 0);

  const bars = useMemo(
    () => Array.from({ length: BAR_COUNT }, (_, i) => 0.35 + ((i * 37) % 65) / 100),
    [],
  );

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onTime = () => setCurrent(a.currentTime);
    const onMeta = () => {
      if (a.duration && isFinite(a.duration)) setDuration(a.duration);
    };
    const onEnd = () => {
      setPlaying(false);
      setCurrent(0);
    };
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('ended', onEnd);
    return () => {
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('ended', onEnd);
    };
  }, [src]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a || !src) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  // Brief 158 §4 — the bubble's own ink on both sides (theirs was dark ink on a dark bubble).
  const fg = MSG.INK;
  const trackDim = 'rgba(255,255,255,0.32)';
  const timeColor = isOutgoing ? '#F1DFC9' : MSG.INK_2;

  const progress = duration > 0 ? current / duration : 0;
  const activeIdx = Math.floor(progress * BAR_COUNT);

  if (error && !src) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          color: timeColor,
          fontSize: 12,
        }}
      >
        <AlertCircle size={14} />
        {t('error.voiceUnavailable')}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: 230,
        maxWidth: '100%',
        padding: '9px 12px',
      }}
    >
      {src ? <audio ref={audioRef} src={src} preload="metadata" /> : null}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t('action.pause') : t('action.play')}
        disabled={!src}
        style={{
          flexShrink: 0,
          width: 34,
          height: 34,
          borderRadius: 17,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: MSG.INK,
          border: 'none',
          color: iconColor,
          cursor: src ? 'pointer' : 'default',
          padding: 0,
        }}
      >
        {playing ? (
          <Pause size={14} fill="currentColor" />
        ) : (
          <Play size={14} fill="currentColor" style={{ marginLeft: 1 }} />
        )}
      </button>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            height: 24,
          }}
        >
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                width: 2,
                height: `${h * 100}%`,
                borderRadius: 1,
                background: i < activeIdx ? fg : trackDim,
              }}
            />
          ))}
        </div>
        <div
          style={{
            ...FIGURE,
            fontSize: 12,
            fontVariantNumeric: 'tabular-nums',
            color: timeColor,
          }}
        >
          {formatTime(playing || current > 0 ? current : duration)}
        </div>
      </div>
    </div>
  );
};

export default VoiceNote;
