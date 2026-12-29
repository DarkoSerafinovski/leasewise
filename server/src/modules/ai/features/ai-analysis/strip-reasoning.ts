/**
 * Reasoning modeli (npr. qwen3 preko Groq-a) mogu da vrate "razmišljanje" u
 * `<think>...</think>` bloku ispred odgovora. To nije deo analize za korisnika,
 * pa se uklanja pre keširanja, PDF-a i odgovora API-ja.
 *
 * Pokriva: zatvorene blokove (bilo gde, više puta), odgovor koji počinje bez
 * `<think>` ali sadrži `</think>` (sve pre njega je razmišljanje) i nezatvoren
 * `<think>` (odgovor presečen limitom tokena: sve od njega do kraja se odbacuje).
 */
export function stripReasoning(text: string): string {
  let result = text.replace(/<think\b[^>]*>[\s\S]*?<\/think\s*>/gi, '');

  const strayClose = result.search(/<\/think\s*>/i);
  if (strayClose !== -1) {
    result = result.slice(strayClose).replace(/^<\/think\s*>/i, '');
  }

  const unclosedOpen = result.search(/<think\b[^>]*>/i);
  if (unclosedOpen !== -1) {
    result = result.slice(0, unclosedOpen);
  }

  return result.trim();
}
