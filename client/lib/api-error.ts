import axios from "axios";

interface BackendErrorBody {
  message?: string | string[];
  error?: string;
}

/**
 * Poruka za korisnika iz greške API-ja: backend vraća `message` (string ili
 * niz poruka validacije). Ne loguje i ne vraća telo zahteva (lozinke, tokeni).
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<BackendErrorBody>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message) && message.length > 0) return message.join(", ");
    if (typeof message === "string" && message.trim()) return message;
    if (!error.response) return "Server nije dostupan. Pokušajte ponovo.";
    return fallback;
  }
  return fallback;
}

/** HTTP status greške API-ja (ili `undefined` za mrežne i ostale greške). */
export function getApiErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
