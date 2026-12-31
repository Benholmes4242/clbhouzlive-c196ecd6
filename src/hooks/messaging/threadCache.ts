import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import type { ThreadMessage } from '@/types/messaging';

type ThreadInfinite = InfiniteData<ThreadMessage[], string | null>;

/** Phase 4: optimistic hides are actor-local overlays, never shared server-page edits. */
export function hiddenMessagesKey(conversationId: string | null, actor: { actorType: string; actorId: string } | null) {
  return ['messaging', 'hidden', conversationId, actor?.actorType ?? null, actor?.actorId ?? null] as const;
}

function threadKey(conversationId: string) {
  return ['messaging', 'thread', conversationId] as const;
}

function updateInfinite(
  queryClient: QueryClient,
  conversationId: string,
  updater: (prev: ThreadInfinite) => ThreadInfinite,
): void {
  queryClient.setQueryData<ThreadInfinite>(threadKey(conversationId), (prev) => {
    if (!prev) {
      // No cache yet: seed one page with nothing; caller will insert.
      return { pages: [[]], pageParams: [null] } as ThreadInfinite;
    }
    return updater(prev);
  });
}

/** Insert an optimistic message at the front of the newest page (get_thread is newest-first). */
export function insertOptimistic(
  queryClient: QueryClient,
  conversationId: string,
  msg: ThreadMessage,
): void {
  updateInfinite(queryClient, conversationId, (prev) => {
    const pages = prev.pages.slice();
    const head = pages[0] ? pages[0].slice() : [];
    head.unshift(msg);
    pages[0] = head;
    return { ...prev, pages };
  });
}

/** Merge server fields into the optimistic row (matched by client_id) and mark sent. */
export function resolveOptimistic(
  queryClient: QueryClient,
  conversationId: string,
  clientId: string,
  serverRow: Partial<ThreadMessage>,
): void {
  updateInfinite(queryClient, conversationId, (prev) => {
    const pages = prev.pages.map((page) =>
      page.map((m) =>
        m.client_id === clientId
          ? ({ ...m, ...serverRow, client_id: clientId, status: 'sent' } as ThreadMessage)
          : m,
      ),
    );
    return { ...prev, pages };
  });
}

/** Mark the optimistic row (matched by client_id) as failed. */
export function markFailed(
  queryClient: QueryClient,
  conversationId: string,
  clientId: string,
): void {
  updateInfinite(queryClient, conversationId, (prev) => {
    const pages = prev.pages.map((page) =>
      page.map((m) =>
        m.client_id === clientId ? ({ ...m, status: 'failed' } as ThreadMessage) : m,
      ),
    );
    return { ...prev, pages };
  });
}

/** Remove the optimistic row (matched by client_id) entirely. */
export function removeOptimistic(
  queryClient: QueryClient,
  conversationId: string,
  clientId: string,
): void {
  updateInfinite(queryClient, conversationId, (prev) => {
    const pages = prev.pages.map((page) => page.filter((m) => m.client_id !== clientId));
    return { ...prev, pages };
  });
}

/** Set an optimistic row back to 'sending' (used on retry). */
export function markSending(
  queryClient: QueryClient,
  conversationId: string,
  clientId: string,
): void {
  updateInfinite(queryClient, conversationId, (prev) => {
    const pages = prev.pages.map((page) =>
      page.map((m) =>
        m.client_id === clientId ? ({ ...m, status: 'sending' } as ThreadMessage) : m,
      ),
    );
    return { ...prev, pages };
  });
}

/**
 * Dedupe by client_id: a server row (real UUID id, status !== 'failed') wins
 * over an optimistic row (id starts with 'optimistic-'). Preserves order of
 * first appearance in the incoming list.
 */
export function dedupeByClientId(list: ThreadMessage[]): ThreadMessage[] {
  const byKey = new Map<string, ThreadMessage>();
  const order: string[] = [];

  const isOptimistic = (m: ThreadMessage) =>
    typeof m.id === 'string' && m.id.startsWith('optimistic-');

  for (const m of list) {
    const key = m.client_id ?? m.id;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, m);
      order.push(key);
      continue;
    }
    // Prefer the server row: not optimistic id, and not failed.
    const existingIsServer = !isOptimistic(existing) && existing.status !== 'failed';
    const incomingIsServer = !isOptimistic(m) && m.status !== 'failed';
    if (incomingIsServer && !existingIsServer) {
      byKey.set(key, m);
    }
    // else keep existing (server already there, or both optimistic - keep first)
  }

  return order.map((k) => byKey.get(k)!).filter(Boolean);
}

// ───────────────────────────────────────────────────────────────────────────
// Brief 159 §1 — the per-conversation SEND STORE.
//
// Optimistic messages never live in the React Query thread cache (any
// refetch replaced the pages and wiped them). They live here, at module
// level, so every useSendMessage instance (Composer, ThreadV2Page, share
// sheets) shares one set of payloads (retry from any instance works) and one
// promise chain per conversation (sends reach msg_send in order).
// useThread appends a conversation's pending entries after the server
// messages and drops an entry once a fetched page contains its server id.
// ───────────────────────────────────────────────────────────────────────────

export interface PendingTextPayload {
  body?: string | null;
  type?: ThreadMessage['type'];
  attachments?: ThreadMessage['attachments'];
  replyToId?: string | null;
  metadata?: ThreadMessage['metadata'];
}
export interface PendingMediaPayload {
  kind: 'image' | 'voice' | 'video';
  file: File | Blob;
  body?: string | null;
  localUrl: string;
}
export type PendingPayload =
  | { kind: 'text'; payload: PendingTextPayload }
  | { kind: 'media'; media: PendingMediaPayload };

export interface PendingEntry {
  clientId: string;
  message: ThreadMessage;
  payload: PendingPayload;
  status: 'sending' | 'sent' | 'failed';
  /** msg_send's returned id, once known. */
  serverId: string | null;
  /** §1f refusal key, when the server refused the message outright. */
  refusal: RefusalKey | null;
  seq: number;
}

export type RefusalKey = 'blocked' | 'standards' | 'clubChecking' | 'notMember';

/** §1f — the exact server messages that are refusals (no retry). */
export function refusalKeyOf(errorMessage: string | null | undefined): RefusalKey | null {
  switch ((errorMessage ?? '').trim()) {
    case 'blocked': return 'blocked';
    case 'This content violates our community standards.': return 'standards';
    case 'This club is still being checked. It opens once the claim is approved.': return 'clubChecking';
    case 'not a member of this conversation': return 'notMember';
    default: return null;
  }
}

const pendingStore = new Map<string, Map<string, PendingEntry>>();
const snapshots = new Map<string, ThreadMessage[]>();
const chains = new Map<string, Promise<unknown>>();
const listeners = new Set<() => void>();
let seqCounter = 0;
const EMPTY: ThreadMessage[] = [];

function emit(conversationId: string) {
  snapshots.delete(conversationId);
  listeners.forEach((l) => l());
}

export function subscribePending(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Stable (per change) list of a conversation's pending messages, in send order. */
export function getPendingMessages(conversationId: string | null): ThreadMessage[] {
  if (!conversationId) return EMPTY;
  const cached = snapshots.get(conversationId);
  if (cached) return cached;
  const map = pendingStore.get(conversationId);
  if (!map || map.size === 0) { snapshots.set(conversationId, EMPTY); return EMPTY; }
  const list = [...map.values()]
    .sort((a, b) => a.seq - b.seq)
    .map((e) => ({ ...e.message, status: e.status, refusal: e.refusal } as ThreadMessage));
  snapshots.set(conversationId, list);
  return list;
}

export function getPendingEntry(conversationId: string, clientId: string): PendingEntry | undefined {
  return pendingStore.get(conversationId)?.get(clientId);
}

export function addPending(
  conversationId: string,
  entry: Omit<PendingEntry, 'seq' | 'status' | 'serverId' | 'refusal'>,
): void {
  let map = pendingStore.get(conversationId);
  if (!map) { map = new Map(); pendingStore.set(conversationId, map); }
  map.set(entry.clientId, { ...entry, status: 'sending', serverId: null, refusal: null, seq: ++seqCounter });
  emit(conversationId);
}

export function updatePending(
  conversationId: string,
  clientId: string,
  patch: Partial<Pick<PendingEntry, 'status' | 'serverId' | 'refusal'>> & { message?: Partial<ThreadMessage> },
): void {
  const e = pendingStore.get(conversationId)?.get(clientId);
  if (!e) return;
  const { message, ...rest } = patch;
  pendingStore.get(conversationId)!.set(clientId, {
    ...e,
    ...rest,
    message: message ? ({ ...e.message, ...message } as ThreadMessage) : e.message,
  });
  emit(conversationId);
}

export function removePending(conversationId: string, clientId: string): void {
  const map = pendingStore.get(conversationId);
  if (!map?.delete(clientId)) return;
  emit(conversationId);
}

/** Drop entries whose server id now appears in fetched pages. */
export function prunePending(conversationId: string, fetchedIds: Set<string>): void {
  const map = pendingStore.get(conversationId);
  if (!map) return;
  let changed = false;
  for (const [k, e] of map) {
    if (e.serverId && fetchedIds.has(e.serverId)) { map.delete(k); changed = true; }
  }
  if (changed) emit(conversationId);
}

/** §1c — run `task` after every earlier send in this conversation has finished. */
export function enqueueSend<T>(conversationId: string, task: () => Promise<T>): Promise<T> {
  const prev = chains.get(conversationId) ?? Promise.resolve();
  const next = prev.then(task, task);
  chains.set(conversationId, next.catch(() => undefined));
  return next;
}

/** Test helper: forget every pending entry and chain. */
export function __resetPendingStore(): void {
  pendingStore.clear();
  snapshots.clear();
  chains.clear();
  listeners.forEach((l) => l());
}
