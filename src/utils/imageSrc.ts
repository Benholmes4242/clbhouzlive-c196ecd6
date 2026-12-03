/**
 * imageSrc — the one URL builder for post/avatar images.
 *
 * Images on TRANSFORMABLE_HOSTS are resized by Cloudflare Image
 * Transformations (zone-scoped on clbhouz.co.uk). `format=auto` negotiates on
 * the request's Accept header, so browsers receive AVIF/WebP — keep it.
 * Every other URL (blob:, data:, Stream thumbnails, other hosts) is returned
 * unchanged. onerror=redirect makes any failed transformation fall back to
 * the original file.
 */
/** Brief 93 amendment 1: hosts on the clbhouz.co.uk Cloudflare zone. */
export const TRANSFORMABLE_HOSTS = ['media.clbhouz.co.uk', 'courses.clbhouz.co.uk'] as const;

export const POST_IMAGE_WIDTHS = [480, 720, 1080, 1440] as const;

function parseMedia(url: string): URL | null {
  if (!url || url.startsWith('blob:') || url.startsWith('data:')) return null;
  try {
    const u = new URL(url);
    if (!(TRANSFORMABLE_HOSTS as readonly string[]).includes(u.hostname)) return null;
    if (u.pathname.startsWith('/cdn-cgi/')) return null; // already transformed
    return u;
  } catch {
    return null;
  }
}

export function isTransformable(url: string | null | undefined): boolean {
  return !!url && parseMedia(url) !== null;
}

export function imageSrc(url: string, width: number): string;
export function imageSrc(url: string | null | undefined, width: number): string | undefined;
export function imageSrc(url: string | null | undefined, width: number): string | undefined {
  if (!url) return url ?? undefined;
  const u = parseMedia(url);
  if (!u) return url;
  const path = u.pathname.replace(/^\/+/, '');
  const w = Math.max(1, Math.round(width));
  return `${u.origin}/cdn-cgi/image/width=${w},format=auto,quality=80,onerror=redirect/${path}${u.search}`;
}

/** src/srcSet/sizes for a full-width post image. Non-media URLs get src only. */
export function postImageProps(url: string | null | undefined): {
  src: string | undefined;
  srcSet?: string;
  sizes?: string;
} {
  if (!url) return { src: undefined };
  if (!isTransformable(url)) return { src: url };
  return {
    src: imageSrc(url, 1080),
    srcSet: POST_IMAGE_WIDTHS.map((w) => `${imageSrc(url, w)} ${w}w`).join(', '),
    sizes: '100vw',
  };
}

/** Brief 93 §4: fixed transformation widths. Few distinct widths keep the
 *  number of billed Cloudflare transformations small. */
export const IMAGE_BUCKETS = [120, 240, 360, 480, 720, 1080, 1440] as const;

/** The smallest bucket covering cssWidth × min(DPR, 3); the largest bucket caps it. */
export function imageBucket(cssWidth: number, dpr?: number): number {
  const ratio = Math.min(Math.max(dpr ?? (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1), 1), 3);
  const need = Math.max(1, cssWidth) * ratio;
  return IMAGE_BUCKETS.find((b) => b >= need) ?? IMAGE_BUCKETS[IMAGE_BUCKETS.length - 1];
}

/** imageSrc at the bucket for the element's rendered CSS width (never the
 *  loaded image's width). Non-media URLs pass through unchanged. */
export function sizedImageSrc(url: string, cssWidth: number): string;
export function sizedImageSrc(url: string | null | undefined, cssWidth: number): string | undefined;
export function sizedImageSrc(url: string | null | undefined, cssWidth: number): string | undefined {
  return imageSrc(url, imageBucket(cssWidth));
}

/** CSS width of a full-bleed or two-column phone tile, from the layout
 *  viewport (never the loaded image). */
export function fullViewportWidth(): number {
  return typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : 390;
}
export function halfViewportWidth(): number {
  return Math.ceil(fullViewportWidth() / 2);
}
