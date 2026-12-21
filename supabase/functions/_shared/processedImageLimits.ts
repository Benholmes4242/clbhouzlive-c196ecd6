// Brief 234. Limits on what process-image builds and stores: the overlays a
// caller sends, and the size of the finished file. Unit-tested under vitest.
import { MEMBER_IMAGE_MAX_BYTES } from './uploadRules.ts';

export const MAX_TEXT_OVERLAYS = 20;
export const MAX_OVERLAY_TEXT = 280;
/** The largest accepted source, grown by a third for base64, plus 256 KB. */
export const PROCESSED_SVG_MAX_BYTES = Math.ceil(MEMBER_IMAGE_MAX_BYTES * 4 / 3) + 262144;

export type Refusal = { status: number; error: string };

/** Null when the overlays are within the limits. */
export function overlayRefusal(overlays: unknown): Refusal | null {
  if (!Array.isArray(overlays)) return null;
  if (overlays.length > MAX_TEXT_OVERLAYS) return { status: 400, error: 'Too many text overlays' };
  if (overlays.some(o => typeof o?.text === 'string' && o.text.length > MAX_OVERLAY_TEXT)) {
    return { status: 400, error: 'Overlay text too long' };
  }
  return null;
}

/** Null when the finished file is within the limit. */
export function processedSizeRefusal(byteLength: number): Refusal | null {
  return byteLength > PROCESSED_SVG_MAX_BYTES ? { status: 413, error: 'Processed image too large' } : null;
}
