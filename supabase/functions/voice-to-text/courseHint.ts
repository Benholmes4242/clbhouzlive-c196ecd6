// Brief 229 item 2: the transcription hint names the course from the database,
// never from client text. Only `courseId` is read from the request; any prompt
// or instruction field is ignored.
import { whisperPrompt } from './audioFormat.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The course hint, or the fixed hint when no valid course id resolves to a name. */
export async function courseHint(
  body: unknown,
  courseNameFor: (courseId: string) => Promise<string | null>,
  fixedHint: string | null,
): Promise<string | null> {
  const courseId = (body as { courseId?: unknown } | null)?.courseId;
  if (typeof courseId !== 'string' || !UUID.test(courseId)) return fixedHint;
  let name: string | null = null;
  try { name = await courseNameFor(courseId); } catch (_) { name = null; }
  if (typeof name !== 'string' || !name.trim()) return fixedHint;
  return whisperPrompt(`A golf course review of ${name.trim()}.`) ?? fixedHint;
}
