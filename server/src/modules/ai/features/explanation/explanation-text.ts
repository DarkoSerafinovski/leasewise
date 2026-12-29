import {
  SECTION_TITLES,
  type ExplanationSection,
  type SimulationFacts,
} from './simulation-facts';

export function toMarkdown(sections: ExplanationSection[]): string {
  return sections
    .map(({ title, paragraphs }) => `## ${title}\n\n${paragraphs.join('\n\n')}`)
    .join('\n\n');
}

/**
 * Tekst LLM-a u odeljke. `null` kada ne sadrži tačno tražene naslove, svaki sa
 * tekstom: tada je odgovor presečen ili model nije pratio uputstvo.
 */
export function parseSections(markdown: string): ExplanationSection[] | null {
  const sections: ExplanationSection[] = [];
  for (const line of markdown.split('\n')) {
    const heading = /^#{1,4}\s+(.*)$/.exec(line.trim());
    const text = (heading ? heading[1] : line)
      .replace(/\*\*|__/g, '')
      .replace(/\u2011/g, '-')
      .replace(/ [–—] /g, ', ')
      .replace(/(\d)[ \u00a0\u202f]+%/g, '$1%')
      .replace(/^\s*[-*•]\s+/, '')
      .trim();
    if (!text) continue;
    if (heading) sections.push({ title: text, paragraphs: [] });
    else if (sections.length === 0) return null;
    else sections[sections.length - 1].paragraphs.push(text);
  }
  const isComplete =
    sections.length === SECTION_TITLES.length &&
    sections.every(
      ({ title, paragraphs }, index) =>
        title === SECTION_TITLES[index] && paragraphs.length > 0,
    );
  return isComplete ? sections : null;
}

/** „1.270“, „6,8“ i „6.8“ u isti oblik; tačka ispred tri cifre deli hiljade. */
function readNumbers(text: string): Set<string> {
  const joined = text.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '$1');
  const found = joined.match(/\d+(?:[.,]\d+)*/g) ?? [];
  return new Set(
    found.map((raw) =>
      String(Number(raw.replace(/\.(?=\d{3}(?!\d))/g, '').replace(',', '.'))),
    ),
  );
}

const CONDITIONAL =
  /(^|[^\p{L}])(ako|kada|kad|dok|ukoliko|slučaju|samo uz)[^\p{L}]/iu;
const CASH_WINS =
  /(keš|gotovina) ((je|bi|ostaje) )?(\p{L}+ )?(bolj|povoljnij|isplativij|jeftinij)|(finansiranje|lizing|kredit|zakup) ((je|vas) )?(\p{L}+ )?(skuplj|lošij|nepovoljnij)|manje nego (uz|da ste|kupac|kod|za) /iu;
const FINANCING_WINS =
  /(finansiranje|lizing|kredit|zakup) ((je|ostaje) )?(\p{L}+ )?(bolj|povoljnij|isplativij|jeftinij)|(keš|gotovina) (je )?(\p{L}+ )?(skuplj|lošij|nepovoljnij)/iu;

/** Zašto tekst LLM-a ne sme da se prikaže; `null` kada je u redu. */
export function findProblem(
  sections: ExplanationSection[],
  facts: SimulationFacts,
): string | null {
  const text = sections.flatMap((section) => section.paragraphs).join('\n');
  if (/[\u0400-\u04ff\u3040-\u30ff\u3400-\u9fff]/.test(text)) {
    return 'pismo nije latinica';
  }
  if (/(mjese|vrijed|cijen|uvijek|donio|htio|dijel)/iu.test(text)) {
    return 'tekst nije ekavica';
  }
  if (/dinar|\bRSD\b|dolar|\$/i.test(text)) return 'pogrešna valuta';

  const known = readNumbers(`${facts.summary}\n${toMarkdown(facts.sections)}`);
  const used = readNumbers(text);
  const unknown = [...used].filter((value) => !known.has(value));
  if (unknown.length > 0) return `nepoznati brojevi: ${unknown.join(', ')}`;

  // Izostavljeno upozorenje je opasnije od lošeg stila.
  const risks = facts.sections.find(({ title }) => title === SECTION_TITLES[1]);
  const omitted = [...readNumbers(risks?.paragraphs.join('\n') ?? '')].filter(
    (value) => !used.has(value),
  );
  if (omitted.length > 0) {
    return `izostavljeni brojevi iz upozorenja: ${omitted.join(', ')}`;
  }

  // Uslovne rečenice („ako donese manje...“) smeju da govore i o drugom ishodu.
  const contradiction = {
    better: [CASH_WINS],
    worse: [FINANCING_WINS],
    equal: [CASH_WINS, FINANCING_WINS],
  }[facts.outcome];
  const isWrong = text
    .split(/(?<=[^\d][.!?])\s+|\n/)
    .some(
      (sentence) =>
        !CONDITIONAL.test(` ${sentence}`) &&
        contradiction.some((pattern) => pattern.test(sentence)),
    );
  return isWrong ? 'tekst protivreči zaključku' : null;
}
