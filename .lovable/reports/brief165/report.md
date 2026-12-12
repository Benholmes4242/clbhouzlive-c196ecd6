
## First live run
- 12 Dec 2026: set edge function secret `MESSAGE_MEDIA_SWEEP_LIVE` = `1`.
- Attempted one live run with `POST /functions/v1/message-media-sweep`, no body. Full response: status **401**, body `{"error":"Unauthorized"}`.
- Cause: the request carried no Authorization header. This project uses its own connected backend, so the agent's function tool can't attach the preview's admin session, and the agent can't read secret values to send `x-internal-secret`. No files were removed. No code or tests were changed.
- Pending: one admin-authenticated live run (an admin bearer token or the internal secret), with its response recorded here.
