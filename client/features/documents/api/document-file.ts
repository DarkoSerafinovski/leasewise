import { api } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-error";

/**
 * Otvara sadržaj dokumenta u novom tabu. Fajl se preuzima preko `api`
 * (httpOnly cookie sesija, `withCredentials`), pa backend proverava vlasništvo;
 * nema javnog URL-a do fajla. Prozor se otvara odmah (pre `await`), da ga
 * browser ne blokira kao popup.
 */
export async function openDocumentFile(documentId: string): Promise<void> {
  const tab = window.open("", "_blank");
  try {
    const { data } = await api.get<Blob>(`/documents/${documentId}/file`, {
      responseType: "blob",
    });
    const url = URL.createObjectURL(data);
    if (tab) {
      tab.location.href = url;
    } else {
      window.location.assign(url);
    }
    // Tab je učitao blob; URL se oslobađa malo kasnije.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    tab?.close();
    // Telo greške je Blob (responseType), pa se poruka čita posebno.
    throw new Error(await readBlobError(error));
  }
}

async function readBlobError(error: unknown): Promise<string> {
  const fallback = "Fajl dokumenta nije dostupan.";
  const data = (error as { response?: { data?: unknown } })?.response?.data;
  if (data instanceof Blob) {
    try {
      const body = JSON.parse(await data.text()) as { message?: string };
      if (typeof body.message === "string") return body.message;
    } catch {
      return fallback;
    }
  }
  return getApiErrorMessage(error, fallback);
}
