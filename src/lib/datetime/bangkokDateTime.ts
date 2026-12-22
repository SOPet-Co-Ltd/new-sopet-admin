const BANGKOK_OFFSET = '+07:00';

/** Admin DateTimePicker wall clock: `YYYY-MM-DDTHH:mm` (optional seconds). */
const NAIVE_WALL_CLOCK = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/;

/**
 * Treat a naive admin picker value as Asia/Bangkok and return a UTC ISO instant.
 * Values that already include `Z` or an offset are parsed as absolute instants.
 *
 * iss-0105 / MS-083: naive `YYYY-MM-DDTHH:mm` was stored as UTC, so coupons
 * stayed valid 7 hours after the Thai "สิ้นสุด" time.
 */
export function bangkokWallClockToUtcIso(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;

  if (/[zZ]$/.test(trimmed) || /[+-]\d{2}:\d{2}$/.test(trimmed)) {
    const instant = new Date(trimmed);
    return Number.isNaN(instant.getTime()) ? undefined : instant.toISOString();
  }

  const match = NAIVE_WALL_CLOCK.exec(trimmed);
  if (!match) return undefined;

  const instant = new Date(`${match[1]}T${match[2]}:00${BANGKOK_OFFSET}`);
  return Number.isNaN(instant.getTime()) ? undefined : instant.toISOString();
}

/**
 * Convert a stored ISO instant into the DateTimePicker wall clock in Asia/Bangkok.
 */
export function utcIsoToBangkokWallClock(value: string | null | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return '';

  const instant = new Date(trimmed);
  if (Number.isNaN(instant.getTime())) return '';

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(instant)
      .map((part) => [part.type, part.value]),
  );

  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}
