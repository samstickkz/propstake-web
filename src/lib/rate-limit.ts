// Best-effort limit per visitor for the public forms. Counts live in memory,
// so each server instance has its own and they reset on a restart. It slows
// down casual abuse; use a Vercel Firewall rule for a hard limit.

const hits = new Map<string, number[]>();
const MAX_KEYS = 5000;

export function allowRequest(
  req: Request,
  name: string,
  limit = 5,
  windowMs = 10 * 60 * 1000
): boolean {
  const ip =
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown";
  const key = `${name}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  // Re-insert so the oldest visitors are dropped first when the map is full.
  hits.delete(key);
  hits.set(key, recent);
  if (hits.size > MAX_KEYS) {
    const oldest = hits.keys().next().value;
    if (oldest !== undefined) hits.delete(oldest);
  }
  return true;
}
