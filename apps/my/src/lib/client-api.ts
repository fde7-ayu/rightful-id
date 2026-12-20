"use client";

/**
 * fetch() for the portal's own /api/me/* routes, with the session rules
 * handled in one place:
 *
 * - 401 (session gone or token expired): go to sign-in, then come back here.
 * - 403 reauth_required (sensitive action without a recent sign-in): explain,
 *   then send the user through a fresh sign-in and back to this page. They
 *   repeat the action afterwards, within the next few minutes.
 *
 * While the browser navigates away the returned promise never settles, so the
 * calling button simply stays in its busy state. If the user declines the
 * re-authentication prompt, the original 403 response is returned.
 */
const NEVER = new Promise<Response>(() => {});

function here(): string {
  return window.location.pathname + window.location.search;
}

/** Guard against a sign-in loop when the API keeps refusing fresh tokens
 *  (for example a missing ZITADEL audience scope): bounce at most once a minute. */
function recentlyBounced(): boolean {
  try {
    const key = "rid_auth_bounce";
    const last = Number(window.sessionStorage.getItem(key) ?? 0);
    if (Date.now() - last < 60_000) return true;
    window.sessionStorage.setItem(key, String(Date.now()));
  } catch {
    /* storage unavailable: allow the redirect */
  }
  return false;
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, { credentials: "same-origin", ...init });
  if (res.status === 401 && !recentlyBounced()) {
    window.location.assign(`/login?redirect=${encodeURIComponent(here())}`);
    return NEVER;
  }
  if (res.status === 403) {
    const data = await res
      .clone()
      .json()
      .catch(() => ({}));
    if ((data as { error?: string }).error === "reauth_required") {
      const ok = window.confirm(
        "For your security, please sign in again to continue.\n\nYou will come back to this page; then repeat the action.",
      );
      if (ok) {
        window.location.assign(`/login?reauth=1&redirect=${encodeURIComponent(here())}`);
        return NEVER;
      }
    }
  }
  return res;
}
