// Rate-prompt local-time policy. Due prompts are never discarded: outside
// 08:00–20:59 the notification is stored with send_after at the next local 08:00.

interface LocalParts { year: number; month: number; day: number; hour: number }

function localParts(now: Date, timeZone: string): LocalParts {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", hourCycle: "h23",
  });
  const parts: Record<string, string> = {};
  for (const part of formatter.formatToParts(now)) parts[part.type] = part.value;
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day), hour: Number(parts.hour) };
}

function nextDate(parts: LocalParts): LocalParts {
  const next = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + 1, 12));
  return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate(), hour: 8 };
}

/** Convert a local 08:00 calendar date to its UTC instant, including DST offsets. */
function localEightToUtc(parts: LocalParts, timeZone: string): Date {
  let guess = Date.UTC(parts.year, parts.month - 1, parts.day, 8);
  const desired = Date.UTC(parts.year, parts.month - 1, parts.day, 8);
  for (let i = 0; i < 3; i++) {
    const actual = localParts(new Date(guess), timeZone);
    const actualAsUtc = Date.UTC(actual.year, actual.month - 1, actual.day, actual.hour);
    const adjustment = desired - actualAsUtc;
    guess += adjustment;
    if (adjustment === 0) break;
  }
  return new Date(guess);
}

/** null means send now; otherwise the notification's exact send_after value. */
export function ratePromptSendAfter(now: Date, timeZone = "Europe/London"): string | null {
  try {
    const local = localParts(now, timeZone);
    if (local.hour >= 8 && local.hour < 21) return null;
    const target = local.hour < 8 ? { ...local, hour: 8 } : nextDate(local);
    return localEightToUtc(target, timeZone).toISOString();
  } catch {
    const hour = now.getUTCHours();
    if (hour >= 8 && hour < 21) return null;
    const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 8));
    if (hour >= 21) target.setUTCDate(target.getUTCDate() + 1);
    return target.toISOString();
  }
}
