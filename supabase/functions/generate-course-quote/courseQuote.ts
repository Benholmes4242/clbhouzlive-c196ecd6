// Brief 229 item 1: one stored quote per course, kept for thirty days.
// No runtime imports, so the rule is exercised by the app's test suite with a
// fake store and a fake AI call. index.ts supplies the real ones.

export const QUOTE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface StoredQuote { quote: string; generated_at: string }
export interface QuoteRow { course_id: string; quote: string; model: string; generated_at: string }
export interface QuoteStore {
  /** The course's name and country from golf_courses, or null when it is not a course. */
  course(id: string): Promise<{ name: string; country: string | null } | null>;
  stored(id: string): Promise<StoredQuote | null>;
  /** Plain insert. 'exists' when the course already has a row. */
  insert(row: QuoteRow): Promise<'inserted' | 'exists'>;
  /** Overwrites the row only while its generated_at is before the cutoff. */
  replaceIfOlder(row: QuoteRow, cutoffIso: string): Promise<void>;
}
export type QuoteResult = { status: 400; error: string } | { status: 200; quote: string };

export function isFresh(stored: StoredQuote | null, now: number): stored is StoredQuote {
  if (!stored?.quote) return false;
  const at = Date.parse(stored.generated_at);
  return Number.isFinite(at) && now - at < QUOTE_MAX_AGE_MS;
}

/** Name and country come from the database by id; nothing else in the request is used. */
export async function courseQuote(
  courseId: unknown,
  store: QuoteStore,
  generate: (courseName: string) => Promise<string>,
  model: string,
  now: number = Date.now(),
): Promise<QuoteResult> {
  if (typeof courseId !== 'string' || !UUID.test(courseId)) return { status: 400, error: 'A course id is required' };
  const course = await store.course(courseId);
  if (!course?.name) return { status: 400, error: 'Unknown course' };

  const existing = await store.stored(courseId);
  if (isFresh(existing, now)) return { status: 200, quote: existing.quote };

  const quote = await generate(course.name);
  const row: QuoteRow = { course_id: courseId, quote, model, generated_at: new Date(now).toISOString() };
  if ((await store.insert(row)) === 'exists') {
    await store.replaceIfOlder(row, new Date(now - QUOTE_MAX_AGE_MS).toISOString());
  }
  // What is stored after the save wins, so two members at once get one quote.
  const after = await store.stored(courseId);
  return { status: 200, quote: after?.quote || quote };
}
