// Brief 228 1e. Every piece of user text placed in an email goes through this,
// so a name or note can never become markup in the recipient's mail client.
// No imports on purpose: the module is unit-tested under vitest.
const ENTITIES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;',
};

export function escapeHtml(text: unknown): string {
  if (text === null || text === undefined) return '';
  return String(text).replace(/[&<>"'`]/g, (c) => ENTITIES[c]);
}
