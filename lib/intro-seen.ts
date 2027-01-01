/** Set once the visitor has been through the intro. Also read by the inline script in app/layout.tsx. */
export const INTRO_SEEN_KEY = "medo-fm:intro-seen";

// Storage can be unavailable, for example when a browser blocks site data. The
// intro then simply plays on every visit.

export function hasSeenIntro(): boolean {
  try {
    return localStorage.getItem(INTRO_SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

export function markIntroSeen() {
  try {
    localStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {}
}
