/** Next.js dynamic segments encode colons (e.g. guest ids become `guest%3Aphone`). */
export function decodeRouteCustomerId(raw: string | undefined): string {
  if (!raw) return '';
  if (!raw.includes('%')) return raw;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
