# Brief 234 — Security: last code findings from the 13:27 scan, and the Insights 403

## Changes by item
1. **Domain code randomness**: `supabase/functions/_shared/secureCode.ts` (`sixDigitCode`, `SIX_DIGIT_DRAW_LIMIT = 4_294_000_000`) draws from `crypto.getRandomValues(new Uint32Array(1))`, retries at `>= 4_294_000_000`, and returns `String(100000 + (value % 900000))`. `supabase/functions/send-domain-verification-code/index.ts` imports `sixDigitCode` and uses it in `generateCode`.
2. **Process-image output size**: `supabase/functions/_shared/processedImageLimits.ts` (`MAX_TEXT_OVERLAYS = 20`, `MAX_OVERLAY_TEXT = 280`, `PROCESSED_SVG_MAX_BYTES = Math.ceil(MEMBER_IMAGE_MAX_BYTES * 4 / 3) + 262144`). `supabase/functions/process-image/index.ts` refuses >20 overlays (`400 Too many text overlays`) and >280-char overlay text (`400 Overlay text too long`) before `generateProcessedSvg`, and refuses finished SVGs over `PROCESSED_SVG_MAX_BYTES` (`413 Processed image too large`) before upload; every refusal marks the `post_media` row failed and uploads nothing.
3. **Insights 403 (front end only)**:
   - 3a: `src/pages/BusinessInsightsPageV2.tsx` calls `useBusinessInsightsFunnel(membership?.canViewInsights ? business?.id : undefined, RANGE_DAYS[dateRange])`.
   - 3b: `src/pages/BusinessProfileEditor.tsx` calls `useBusinessInsightsFunnel(membership?.canViewInsights ? business?.id : undefined, 30)`.
4. **Ignore applied**: `public.user_profiles` / `is_verified_golfer` ignored with Ben's reason citing `guard_golfer_verification` (`security_fix_13`, tested live in `security_fix_18`).

## Authorised test change
- `src/test/brief200.test.tsx:31` (approved by Ben): added `canViewInsights: true` to the `useBusinessMembership` mock (`{ role: fx.role, canViewInsights: true }`). Line 106 (`expect(fx.funnelArgs).toHaveBeenCalledWith('b1', 30)`) and every other line untouched.

## Full suite (`bunx vitest run --shard=N/4 --maxWorkers=2`)
- Before: **16,245 passed / 1,222 files / 0 failed**
- After: **16,259 passed / 1,223 files / 0 failed** (+14 tests, +1 file, all in `src/test/brief234.test.tsx`)
  - Part 1 (`3382596575`): 306 files, 3,881 passed, 0 failed
  - Part 2 (`529e410bd7`): 306 files, 3,982 passed, 0 failed
  - Part 3 (`b75e6d2402`): 306 files, 4,235 passed, 0 failed
  - Part 4 (`186dca2b3f`): 305 files, 4,161 passed, 0 failed

## Deploy (13:38 UTC)
- `send-domain-verification-code`: empty body 400 / 400; all fields 401 / 401 (no sign-in / public key).
- `process-image`: empty body 401 / 401; all fields 401 / 401 (no sign-in / public key).

## Next step
Start the code-level security scan in the next turn once this save is complete.
