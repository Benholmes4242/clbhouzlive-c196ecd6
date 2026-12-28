# Separate proposed brief — durable hourly cron failure history

Proposal only. No schema, SQL, function body, job, deployment or secret change is included.

## Outcome

Keep failures visible after pg_net's roughly six-hour response window expires, without storing successful response bodies. Ben reports seven known token-gap 503 failures; that is sample evidence, not a daily or future storage forecast.

## Build order and approval gates

1. Ben verifies the live response source, timestamps, transport-error representation and safe request-to-endpoint correlation. A response id alone must not be assumed to contain its endpoint. Read actual constraints, indexes and every relevant writer before proposing changes; no source-only inference of live shape. Ben runs every SQL statement, with key-literal guards on definitions and no secret pasted.
2. Propose a dedicated private failure table: source response identity plus timestamp for deduplication, endpoint path only, HTTP status where available, transport error and a sanitized bounded response excerpt. No query strings, headers, credentials, private member content or full request bodies. Proposed excerpt maximum: 1,024 bytes. If safe sanitization cannot be established, retain a neutral diagnostic code instead of raw text. Never expose service-role reads directly to members.
3. Ben creates the approved table, unique deduplication key and retention index, with service-only writes and no PUBLIC/anon/authenticated table access. Any later admin read uses the existing admin authorization mechanism and its own explicitly reviewed grant. No new function body in committed files.
4. Schedule an hourly database-side copy using the existing dispatch/response sources, not a new edge polling function. Copy completed non-200 responses plus transport failures; success writes nothing. Re-scan the still-retained source window with idempotent inserts so retries and late responses do not duplicate rows. No secret comparisons, receiver calls, purges or replay of failed jobs. Source gaps beyond retention must remain visible, never silently called healthy.
5. Proposed retention: 28 days, with bounded hourly pruning and bounded copy batches. When backlog exceeds a batch, preserve progress and drain safely before source expiry; flag capacity/headroom before activation. Maintain one collector freshness timestamp separately so a stalled collector is distinguishable from zero failures. The exact timestamp store and safe endpoint mapping require live evidence before implementation.
6. Verification: failed HTTP/transport rows captured, 200s omitted, duplicate/late arrivals handled, redaction and byte bound enforced, expired rows pruned, interrupted copy recoverable, source gap and stale collector detectable, unauthorized reads/writes refused. Ben checks real scheduled evidence; no test reaches the live database. Full suite and typecheck precede shipment, with each suite part committed before the next.

## Capacity and trade-offs

Hourly capture bounds normal discovery delay to approximately an hour plus job completion. It does not guarantee recovery after an outage longer than pg_net retention. Failure storms, rather than seven historical rows, set the capacity risk: estimate worst-case retained rows and bytes, indexing, copy/prune work and present disk/compute headroom before building. Pro spend cap makes covered quota exhaustion an availability concern; do not turn it off. Compute/PITR are separate costs, not invocation savings.

No automatic email or push is proposed here. Durable history and collector freshness are the scope; delivery or a new admin screen needs its own signed-off presentation and existing System notices mechanism. Polling and receiver schedules remain unchanged. Jobs 125/126 still await Ben's morning check and an overdue-document count if failing. Metadata dependency/drop, overlay siblings and all other security/Vault/repair/pacing work stay separate.