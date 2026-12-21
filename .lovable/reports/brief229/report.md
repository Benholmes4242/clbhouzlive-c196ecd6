# Brief 229 report (21 Dec 2026)

## Files changed
- supabase/functions/generate-course-quote/index.ts, courseQuote.ts (new)
- supabase/functions/voice-to-text/index.ts, courseHint.ts (new)
- supabase/functions/upload-player-headshot/index.ts, headshotAuth.ts (new)
- src/components/courses/CourseCardAIQuote.tsx, CourseCard.tsx
- src/lib/transcribeAudio.ts, src/features/review-v2/components/VoiceDictateButton.tsx, ReviewComposerV2.tsx
- src/test/brief229.test.ts (new, 16 checks)
- src/test/voiceReviewHint.test.tsx, src/test/brief228FunctionMatrix.test.ts (authorised changes below)

## Test changes (authorised by Ben, 10:25 UTC)
- voiceReviewHint.test.tsx, "transcribeAudio forwards prompt, and omits it when absent": line 31 call `{ prompt: 'A golf course review of St Andrews Links (Old).' }` became `{ courseId: '3f2c1a9e-5b7d-4c8e-9a1f-0b2d4e6f8a10' }`; line 32 expectation `{ audio: 'AQI=', mimeType: 'audio/mp4', prompt: '…' }` became `{ audio: 'AQI=', mimeType: 'audio/mp4', courseId: '3f2c…' }`. Why: the client sends the course id, and the test held no id to send.
- brief228FunctionMatrix.test.ts, "voice notes: the hint is fixed on the server and the request's prompt is ignored": `expect(src).toContain('const { audio, mimeType } = await req.json();')` became `...('const { audio, mimeType, courseId } = await req.json();')`. Why: the function now reads courseId. The other two pins stay.

## Results
- 1c (fake store, counted AI calls): generates once and stores; second and third opens make no AI call; a row older than 30 days replaced once; simultaneous opens return one quote; missing, malformed or unknown id 400 with no AI call. Live: no sign-in 401.
- 2c: hint built from the database name; prompt, instructions and courseName fields ignored; fallback to the fixed hint. Live: no sign-in 401.
- 3: no sign-in 401 Unauthorized (live and in test); member 403 and admin pass in test only.

## Suite
`bunx vitest run --shard=N/4 --maxWorkers=2`. Before 16,145 / 1,217 / 0. After 16,161 / 1,218 / 0. +16, all in brief229.test.ts; none removed or renamed. Final parts: f08f057a2d, e6a805ebc0, 311d75993f, 48e1e61c49. Build OK.

## Deployed
generate-course-quote, voice-to-text, upload-player-headshot at 10:31 UTC, after final parts 1 and 2 and before 3 and 4 finished.

## Not checked live
A signed-in quote read and write against course_ai_quotes; a real voice note with a course; member 403 and admin 200 with a jpeg on the headshot upload.
