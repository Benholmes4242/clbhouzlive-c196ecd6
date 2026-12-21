// Brief 236. The only caller details that pass to Cloudflare with a video
// upload. userId is always the signed-in member, never the request's value.
// No imports on purpose: the module is unit-tested under vitest.
export const UPLOAD_DETAIL_KEYS: readonly string[] = ['name', 'filename', 'filetype', 'postId'];

export function uploadDetails(metadata: Record<string, string>, userId: string): Record<string, string> {
  const kept: Record<string, string> = {};
  for (const key of UPLOAD_DETAIL_KEYS) {
    if (Object.prototype.hasOwnProperty.call(metadata, key) && typeof metadata[key] === 'string') kept[key] = metadata[key];
  }
  kept.userId = userId;
  return kept;
}
