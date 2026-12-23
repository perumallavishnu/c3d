// Launch mode. Set PRELAUNCH_UNTIL (an ISO time, e.g. 2027-01-15T19:00:00+05:30) in the hosting
// settings to show only the waitlist until then; the shop opens by itself when the time passes.
// PREVIEW_KEY lets the team see the real shop before launch: visit /waitlist?preview=<key> once.
// Edge-safe: no database, used by the middleware too.
export const PREVIEW_COOKIE = "c3d_preview";

export function launchAt(): Date | null {
  const raw = process.env.PRELAUNCH_UNTIL;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function isPrelaunch(now = Date.now()) {
  const at = launchAt();
  return Boolean(at && now < at.getTime());
}
