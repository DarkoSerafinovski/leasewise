import axios from "axios";

const REFRESHED_AT_KEY = "leasewise_session_refreshed_at";
const LOCK_NAME = "leasewise-session-refresh";

let pending: Promise<void> | null = null;

/** Jedan po jedan i između tabova, jer svi dele isti refresh token. */
async function withLock(work: () => Promise<void>): Promise<void> {
  // `locks` ne postoji kada sajt nije na HTTPS-u ni na localhost-u.
  if (!navigator.locks) return work();
  await navigator.locks.request(LOCK_NAME, work);
}

/**
 * Traži nov JWT i nov refresh token. Oba su u httpOnly cookie-jima.
 * Preskače se ako je sesija već obnovljena posle slanja odbijenog zahteva,
 * u ovom ili u drugom tabu.
 */
export function refreshSession(baseURL: string, sentAt: number): Promise<void> {
  pending ??= withLock(async () => {
    if (Number(localStorage.getItem(REFRESHED_AT_KEY)) > sentAt) return;
    await axios.post("/auth/refresh", null, { baseURL, withCredentials: true });
    localStorage.setItem(REFRESHED_AT_KEY, String(Date.now()));
  }).finally(() => {
    pending = null;
  });
  return pending;
}
