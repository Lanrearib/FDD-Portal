/*
  A changed wedding date, shared between the counsellor's screen and the couple's portal.

  The prototype has no backend, so the change lives in a browser cookie (like the persona switcher).
  A real backend stores it on the proposal case. The cookie has no expiry, so closing the browser
  puts the demo back to its original dates.
*/

export const WEDDING_CHANGE_COOKIE = "fd-demo-wedding-change";

export interface WeddingChange {
  /** The new wedding date, YYYY-MM-DD. */
  date: string;
  /** The date it was before, as shown to people, e.g. "Sat, 7 Nov 2026". */
  from: string;
  reason: string;
}

/** Changes by proposal case reference, e.g. { "PC-26-0064": {...} }. */
export type WeddingChanges = Record<string, WeddingChange>;

export function parseWeddingChanges(raw: string | undefined): WeddingChanges {
  if (!raw) return {};
  try {
    const v = JSON.parse(decodeURIComponent(raw));
    return v && typeof v === "object" ? (v as WeddingChanges) : {};
  } catch {
    return {};
  }
}

/** Browser only: record a change so the couple's portal shows it too. */
export function saveWeddingChange(caseRef: string, change: WeddingChange) {
  const current = parseWeddingChanges(document.cookie.split("; ").find((c) => c.startsWith(`${WEDDING_CHANGE_COOKIE}=`))?.slice(WEDDING_CHANGE_COOKIE.length + 1));
  const next = { ...current, [caseRef]: change };
  document.cookie = `${WEDDING_CHANGE_COOKIE}=${encodeURIComponent(JSON.stringify(next))}; path=/; samesite=lax`;
}
