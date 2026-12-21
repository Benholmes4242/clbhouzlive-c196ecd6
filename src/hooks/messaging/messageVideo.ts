/** Brief 241 — video messages. The message-media store accepts video/mp4,
 * video/quicktime and video/webm up to 50 MB. A video is never compressed.
 * Its duration and size come from the file's own metadata, and its poster
 * is the frame at 0.1 s drawn by the app's existing poster extractor. */
import { extractPoster } from '@/features/post-v2/lib/videoPoster';

export const MESSAGE_VIDEO_MAX_BYTES = 50 * 1024 * 1024;
export const MESSAGE_VIDEO_TOO_LARGE_LINE = 'Videos can be up to 50 MB';
export const MESSAGE_VIDEO_POSTER_AT = 0.1;
const META_TIMEOUT_MS = 5000;

export class MessageVideoTooLargeError extends Error {
  constructor() { super(MESSAGE_VIDEO_TOO_LARGE_LINE); this.name = 'MessageVideoTooLargeError'; }
}

export const isVideoTooLarge = (bytes: number | null | undefined): boolean =>
  typeof bytes === 'number' && bytes > MESSAGE_VIDEO_MAX_BYTES;

/** mp4, mov or webm from the file's type; anything else has no extension of its own. */
export function videoExtFromMime(mime: string): 'mp4' | 'mov' | 'webm' | 'bin' {
  switch ((mime || '').split(';')[0].trim().toLowerCase()) {
    case 'video/mp4': return 'mp4';
    case 'video/quicktime': return 'mov';
    case 'video/webm': return 'webm';
    default: return 'bin';
  }
}

export interface VideoMeta { duration: number | null; width: number | null; height: number | null }
const NO_META: VideoMeta = { duration: null, width: null, height: null };

/** Duration (seconds) and pixel size from the file's metadata; nulls when unreadable. */
export function readVideoMeta(src: string): Promise<VideoMeta> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') { resolve(NO_META); return; }
    const video = document.createElement('video');
    let done = false;
    const finish = (meta: VideoMeta) => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      video.removeAttribute('src');
      try { video.load(); } catch { /* not implemented in this environment */ }
      resolve(meta);
    };
    const timer = window.setTimeout(() => finish(NO_META), META_TIMEOUT_MS);
    video.preload = 'metadata';
    video.muted = true;
    video.onloadedmetadata = () => finish({
      duration: Number.isFinite(video.duration) && video.duration > 0 ? Math.round(video.duration * 10) / 10 : null,
      width: video.videoWidth || null,
      height: video.videoHeight || null,
    });
    video.onerror = () => finish(NO_META);
    video.src = src;
  });
}

/** The poster as a JPEG blob, or null when the frame cannot be made. */
export async function makeVideoPoster(id: string, src: string): Promise<Blob | null> {
  try {
    const dataUrl = await extractPoster(id, src, MESSAGE_VIDEO_POSTER_AT);
    if (!dataUrl || !dataUrl.startsWith('data:image/jpeg')) return null;
    const bytes = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
    const buffer = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i += 1) buffer[i] = bytes.charCodeAt(i);
    return buffer.length > 0 ? new Blob([buffer], { type: 'image/jpeg' }) : null;
  } catch { return null; }
}
