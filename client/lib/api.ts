import axios from "axios";
import { refreshSession } from "./session-refresh";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Kada je zahtev poslat. */
    sentAt?: number;
    /** Zahtev se ponavlja posle obnovljene sesije. */
    isRetry?: boolean;
  }
}

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

// The JWT and the refresh token live in httpOnly cookies set by the backend;
// withCredentials makes the browser send them. JS never sees either.
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/** Podaci o korisniku za prikaz (`AuthContext`); sama sesija je u cookie-ju. */
export const USER_STORAGE_KEY = "leasewise_user";

/** Rute na kojima 401 ne znači da je JWT istekao. */
const SESSION_ROUTES = ["/auth/login", "/auth/logout"];

/** Briše podatke o korisniku; posle toga strana mora da se učita ponovo. */
export function clearStoredUser() {
  localStorage.removeItem(USER_STORAGE_KEY);
  document.cookie = "role=; path=/; max-age=0; SameSite=Lax";
}

/**
 * Prijava više ne važi (istekla je, ili je lozinka promenjena na drugom uređaju).
 * Bez brisanja cookie-ja `proxy.ts` bi korisnika stalno vraćao na nalog.
 * Osvežavanje zaštićenu stranu vodi na prijavu, a javnu ostavlja otvorenom.
 */
async function endSession() {
  // Više zahteva može da bude odbijeno odjednom.
  if (!localStorage.getItem(USER_STORAGE_KEY)) return;
  clearStoredUser();
  await api.post("/auth/logout").catch(() => undefined);
  window.location.reload();
}

api.interceptors.request.use((config) => {
  config.sentAt = Date.now();
  return config;
});

/** JWT traje 15 minuta: na 401 se sesija obnavlja, a zahtev šalje još jednom. */
api.interceptors.response.use(undefined, async (error: unknown) => {
  if (
    !axios.isAxiosError(error) ||
    error.response?.status !== 401 ||
    !error.config ||
    SESSION_ROUTES.includes(error.config.url ?? "") ||
    !localStorage.getItem(USER_STORAGE_KEY)
  ) {
    return Promise.reject(error);
  }

  const { config } = error;
  if (!config.isRetry) {
    try {
      await refreshSession(API_URL, config.sentAt ?? 0);
    } catch (refreshError) {
      // Bez veze sa serverom prijava možda još važi, pa korisnik ostaje prijavljen.
      const isRejected =
        axios.isAxiosError(refreshError) &&
        refreshError.response?.status === 401;
      if (!isRejected) return Promise.reject(refreshError);
      await endSession();
      return Promise.reject(error);
    }
    return api.request({ ...config, isRetry: true });
  }
  await endSession();
  return Promise.reject(error);
});
