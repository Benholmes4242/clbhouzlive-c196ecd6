// Brief 228. File-type checks made on the bytes received, never on the
// declared type alone. No imports on purpose: unit-tested under vitest.

export type SniffedType =
  | 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' | 'image/heic' | 'image/heif' | null;

const ascii = (b: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...b.subarray(from, Math.min(to, b.length)));

/** Reads the leading bytes; null when they are not an image we accept. */
export function sniffImageType(bytes: Uint8Array): SniffedType {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && ascii(bytes, 1, 4) === 'PNG' && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return 'image/png';
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return 'image/webp';
  if (ascii(bytes, 0, 6) === 'GIF87a' || ascii(bytes, 0, 6) === 'GIF89a') return 'image/gif';
  if (ascii(bytes, 4, 8) === 'ftyp') {
    const brand = ascii(bytes, 8, 12);
    if (['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis'].includes(brand)) return 'image/heic';
    if (['mif1', 'msf1', 'heif'].includes(brand)) return 'image/heif';
  }
  return null;
}

export const MB = 1024 * 1024;
/** Member photo uploads (5c). */
export const MEMBER_IMAGE_TYPES: readonly string[] = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif'];
export const MEMBER_IMAGE_MAX_BYTES = 20 * MB;
/** Admin headshot and logo uploads (Step 4). */
export const ADMIN_IMAGE_TYPES: readonly string[] = ['image/jpeg', 'image/png', 'image/webp'];
export const ADMIN_IMAGE_MAX_BYTES = 5 * MB;

export type UploadCheck = { ok: true; type: string } | { ok: false; status: 413 | 415; error: string };

export function checkImageBytes(bytes: Uint8Array, allowed: readonly string[], maxBytes: number): UploadCheck {
  if (bytes.length > maxBytes) return { ok: false, status: 413, error: 'File too large' };
  const type = sniffImageType(bytes);
  if (!type || !allowed.includes(type)) return { ok: false, status: 415, error: 'File type not allowed' };
  return { ok: true, type };
}
