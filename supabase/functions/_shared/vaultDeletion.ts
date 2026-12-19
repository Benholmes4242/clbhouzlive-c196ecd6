/**
 * Destroying a stored England Golf password, and never losing track of one
 * that will not go (Ben's ruling, 16 Dec 2026).
 *
 * The order every caller follows:
 *   1. recordPasswordDeletion  - write the vault entry's id to
 *      whs_vault_deletions BEFORE the connection forgets it.
 *   2. the caller marks the connection disconnected and clears its pointer.
 *      This never waits on, and never depends on, step 3: syncing stops at
 *      once and nothing can reach the secret again even while it exists.
 *   3. tryPasswordDeletion     - three tries, result written to the record.
 *   4. retryPendingPasswordDeletions - run by each scheduled sync run until
 *      the vault confirms the entry is gone. The member is told in the app
 *      when it is; an admin is alerted when the first retry cycle fails.
 *
 * supabase-js does not throw when an RPC fails, it returns `error`; a bare
 * `await rpc()` inside try/catch reports nothing. Everything here reads it.
 *
 * Only the vault entry's id is ever stored or logged, never its content.
 * No Deno or network imports: the checks run this file directly.
 */

/**
 * connect-rollback: a password stored during a connect that was not saved.
 * connect-swap:     the old password after a member signed in again.
 * admin:            removed by hand in the database (Ben's ruling, 19 Dec 2026);
 *                   written by the statement Ben runs, never by this code.
 */
export type DeletionSource =
  | "disconnect" | "delete-handicap-data" | "delete-account"
  | "connect-rollback" | "connect-swap" | "admin";

/** Tries per cycle, inline or background. */
export const VAULT_DELETE_ATTEMPTS = 3;
/** A background cycle leaves a failing entry alone for this long before trying again. */
export const VAULT_RETRY_MIN_GAP_MS = 30 * 60 * 1000;
/** Entries retried per scheduled run. */
export const VAULT_RETRY_BATCH = 20;

export const PASSWORD_GONE_NOTIF_TYPE = "handicap_password_removed";
/* PLACEHOLDERS. Ben writes what the member reads; these are replaced, not edited. */
export const PASSWORD_GONE_NOTICE = {
  title: "[Placeholder] Removed",
  message: "[Placeholder: wording to come from Ben. Says the stored England Golf password has now been removed.]",
};

// deno-lint-ignore no-explicit-any
type Client = any;

export interface DestroyResult { gone: boolean; attempts: number; error: string | null }

/**
 * Is the entry still in the vault? true / false, or null when that cannot be
 * known (whs_vault_secret_exists not created yet, or the read failed).
 * Existence only: this never reads a secret.
 */
export async function vaultSecretExists(client: Client, vaultSecretId: string): Promise<boolean | null> {
  try {
    const { data, error } = await client.rpc("whs_vault_secret_exists", { secret_id: vaultSecretId });
    if (error) return null;
    return typeof data === "boolean" ? data : null;
  } catch {
    return null;
  }
}

/**
 * Up to `attempts` delete calls. Reads the returned error; logs the id only.
 *
 * ALREADY ABSENT IS DONE (Ben's ruling, 16 Dec 2026). How the vault's delete
 * answers for an entry that is not there is not something this code assumes:
 * after every call it asks whether the entry still exists.
 *   - absent            -> gone, whatever the delete said. A retry terminates.
 *   - still present     -> not gone, even if the delete returned no error.
 *   - cannot be known   -> fall back to what the delete said.
 */
export async function destroyVaultSecret(
  client: Client,
  vaultSecretId: string,
  caller: string,
  attempts = VAULT_DELETE_ATTEMPTS,
): Promise<DestroyResult> {
  let last = "";
  let made = 0;
  for (let i = 0; i < attempts; i++) {
    made++;
    try {
      const { error } = await client.rpc("vault_delete_secret", { secret_id: vaultSecretId });
      const exists = await vaultSecretExists(client, vaultSecretId);
      if (exists === false) return { gone: true, attempts: made, error: null };
      if (exists === true) { last = error?.message ?? "delete returned no error but the entry is still present"; continue; }
      if (!error) return { gone: true, attempts: made, error: null };
      last = error.message ?? "rpc error";
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
      // A thrown delete may still have removed it, or it may never have been there.
      if (await vaultSecretExists(client, vaultSecretId) === false) return { gone: true, attempts: made, error: null };
    }
  }
  console.error(JSON.stringify({
    event: "vault_delete_failed", caller, vault_secret_id: vaultSecretId, attempts: made, detail: last.slice(0, 200),
  }));
  return { gone: false, attempts: made, error: last.slice(0, 200) };
}

/**
 * Step 1. Returns whether the record was written. A failure here (the table
 * not yet created, say) is logged and never blocks the disconnect.
 */
export async function recordPasswordDeletion(
  client: Client,
  input: { vaultSecretId: string; userId: string | null; source: DeletionSource },
): Promise<boolean> {
  try {
    const { error } = await client.from("whs_vault_deletions").upsert({
      vault_secret_id: input.vaultSecretId,
      user_id: input.userId,
      source: input.source,
    }, { onConflict: "vault_secret_id", ignoreDuplicates: true });
    if (!error) return true;
    console.error(JSON.stringify({
      event: "vault_deletion_record_failed", source: input.source, vault_secret_id: input.vaultSecretId,
      detail: String(error.message ?? "").slice(0, 200),
    }));
  } catch (err) {
    console.error(JSON.stringify({
      event: "vault_deletion_record_failed", source: input.source, vault_secret_id: input.vaultSecretId,
      detail: (err instanceof Error ? err.message : String(err)).slice(0, 200),
    }));
  }
  return false;
}

/**
 * Step 3. The first, inline, cycle. Returns whether the password is gone.
 * `tellMember` is true when the caller's reply tells the member it is not yet
 * removed, so that the later "it is gone" notice has something to close.
 */
export async function tryPasswordDeletion(
  client: Client,
  input: { vaultSecretId: string; caller: string; tellMember: boolean },
  nowMs = Date.now(),
): Promise<boolean> {
  const r = await destroyVaultSecret(client, input.vaultSecretId, input.caller);
  const at = new Date(nowMs).toISOString();
  try {
    const patch = r.gone
      ? { attempts: r.attempts, last_attempt_at: at, last_error: null, gone_at: at }
      : { attempts: r.attempts, last_attempt_at: at, last_error: r.error, member_told_pending: input.tellMember };
    const { error } = await client.from("whs_vault_deletions").update(patch).eq("vault_secret_id", input.vaultSecretId);
    if (error) console.error(JSON.stringify({ event: "vault_deletion_record_failed", vault_secret_id: input.vaultSecretId, detail: String(error.message ?? "").slice(0, 200) }));
  } catch (err) {
    console.error(JSON.stringify({ event: "vault_deletion_record_failed", vault_secret_id: input.vaultSecretId, detail: String(err).slice(0, 200) }));
  }
  return r.gone;
}

export interface PendingRow {
  id: string; vault_secret_id: string; user_id: string | null; source: DeletionSource;
  attempts: number; retry_cycles: number; last_attempt_at: string | null;
  member_told_pending: boolean; member_told_gone_at: string | null; admin_alerted_at: string | null;
}

/** Pure: is this outstanding entry due another background cycle? */
export function isDueForRetry(row: Pick<PendingRow, "last_attempt_at">, nowMs: number): boolean {
  if (!row.last_attempt_at) return true;
  const last = Date.parse(row.last_attempt_at);
  return !Number.isFinite(last) || nowMs - last >= VAULT_RETRY_MIN_GAP_MS;
}

/** Pure: does the member get the "it is gone" notice? Only one who was told it was not, and who still has an account. */
export function memberIsOwedGoneNotice(row: Pick<PendingRow, "member_told_pending" | "member_told_gone_at" | "user_id" | "source">): boolean {
  return row.member_told_pending && !row.member_told_gone_at && !!row.user_id && row.source !== "delete-account";
}

export interface RetrySummary { due: number; gone: number; stillFailing: number; membersTold: number; adminsAlerted: number }

/**
 * Step 4. One background cycle over every outstanding entry that is due.
 * Never throws: a fault here must not stop the sync run that called it.
 */
export async function retryPendingPasswordDeletions(client: Client, nowMs = Date.now()): Promise<RetrySummary> {
  const out: RetrySummary = { due: 0, gone: 0, stillFailing: 0, membersTold: 0, adminsAlerted: 0 };
  try {
    const { data, error } = await client.from("whs_vault_deletions")
      .select("id, vault_secret_id, user_id, source, attempts, retry_cycles, last_attempt_at, member_told_pending, member_told_gone_at, admin_alerted_at")
      .is("gone_at", null)
      .order("requested_at", { ascending: true })
      .limit(VAULT_RETRY_BATCH * 5);
    if (error) {
      // The table may not exist yet. Nothing outstanding can be known; say so once per run.
      console.warn(JSON.stringify({ event: "vault_deletion_sweep_unavailable", detail: String(error.message ?? "").slice(0, 200) }));
      return out;
    }
    const due = ((data ?? []) as PendingRow[]).filter((r) => isDueForRetry(r, nowMs)).slice(0, VAULT_RETRY_BATCH);
    out.due = due.length;
    for (const row of due) {
      const r = await destroyVaultSecret(client, row.vault_secret_id, `retry:${row.source}`);
      const at = new Date(nowMs).toISOString();
      const patch: Record<string, unknown> = {
        attempts: row.attempts + r.attempts,
        retry_cycles: row.retry_cycles + 1,
        last_attempt_at: at,
        last_error: r.error,
      };
      if (r.gone) {
        out.gone++;
        patch.gone_at = at;
        if (memberIsOwedGoneNotice(row)) {
          const { error: nErr } = await client.from("notifications").insert({
            user_id: row.user_id, type: PASSWORD_GONE_NOTIF_TYPE,
            title: PASSWORD_GONE_NOTICE.title, message: PASSWORD_GONE_NOTICE.message,
            actor_type: "system", actor_id: null, recipient_actor_type: "personal", recipient_actor_id: row.user_id,
            entity_type: "handicap_connect", entity_id: null, read: false, is_read: false,
            data: { link: "/manage/handicap" },
          });
          if (nErr) {
            console.error(JSON.stringify({ event: "vault_deletion_member_notice_failed", id: row.id, detail: String(nErr.message ?? "").slice(0, 200) }));
          } else {
            out.membersTold++;
            patch.member_told_gone_at = at;
          }
        }
      } else {
        out.stillFailing++;
        if (!row.admin_alerted_at) {
          const { error: aErr } = await client.from("admin_notifications").insert({
            type: "vault_delete_failed",
            title: "A stored England Golf password will not delete",
            message: `The member has been disconnected and nothing can use the password, but the vault refused to delete it after ${row.attempts + r.attempts} tries. It is retried on every sync run. Needs a person to look at the vault.`,
            metadata: { deletion_id: row.id, vault_secret_id: row.vault_secret_id, source: row.source, last_error: r.error },
            audience: "full",
            link: "/admin-v2/health",
          });
          if (aErr) {
            console.error(JSON.stringify({ event: "vault_deletion_admin_alert_failed", id: row.id, detail: String(aErr.message ?? "").slice(0, 200) }));
          } else {
            out.adminsAlerted++;
            patch.admin_alerted_at = at;
          }
        }
      }
      const { error: uErr } = await client.from("whs_vault_deletions").update(patch).eq("id", row.id);
      if (uErr) console.error(JSON.stringify({ event: "vault_deletion_record_failed", id: row.id, detail: String(uErr.message ?? "").slice(0, 200) }));
    }
    if (out.due > 0) console.log(JSON.stringify({ event: "vault_deletion_sweep", ...out }));
  } catch (err) {
    console.error(JSON.stringify({ event: "vault_deletion_sweep_failed", detail: (err instanceof Error ? err.message : String(err)).slice(0, 200) }));
  }
  return out;
}
