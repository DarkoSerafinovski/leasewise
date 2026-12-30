import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';
import { describeError } from 'src/common/logging/describe-error';
import { findProblem, parseSections, toMarkdown } from './explanation-text';
import {
  SECTION_TITLES,
  type ExplanationSection,
  type SimulationFacts,
} from './simulation-facts';
import { stripReasoning } from './strip-reasoning';

const SYSTEM_PROMPT = `Ti objašnjavaš rezultat finansijske simulacije kupcu vozila koji nema finansijsko znanje.
Dobijaš ZAKLJUČAK i ČINJENICE koje je izračunao program. Prepričaj ih toplim i jasnim jezikom, kao da razgovaraš sa prijateljem.

Pravila:
- Piši na srpskom, latinicom sa slovima č, ć, š, ž, đ, ekavicom. Obraćaj se sa „vi“.
- ZAKLJUČAK je tačan. Nikad ga ne menjaj i ne tvrdi suprotno. Korisnik ga već vidi, pa ga ne ponavljaj.
- Koristi samo brojeve iz ČINJENICA, prepisane tačno kako pišu. Ništa ne računaj, ne zaokružuj i ne dodaj nove brojeve.
- Svi iznosi su u evrima (€).
- Novac ostaje uložen samo uz finansiranje. Ko plati u kešu, taj novac daje za vozilo. To nikad ne obrni.
- Ne dodaj činjenice, savete ni obećanja kojih nema u tekstu.
- Stručnu reč objasni običnim rečima kada je prvi put pomeneš.
- Kratke rečenice. Bez uvoda, pozdrava, nabrajanja, crtica između rečenica i podebljanog teksta.
- Pod „${SECTION_TITLES[1]}“ zadrži svaku činjenicu i svaki broj iz tog odeljka. Upozorenje ne sme da se izostavi ni ublaži.

Odgovor ima tačno ova tri naslova, ovim redom, i ispod svakog jedan ili dva kratka pasusa:
${SECTION_TITLES.map((title) => `## ${title}`).join('\n')}`;

/** Razmišljanje i odgovor zajedno; uz prompt staje u besplatni limit Groq-a. */
const MAX_TOKENS = 2000;

export interface WrittenExplanation {
  sections: ExplanationSection[];
  model: string;
}

/**
 * LLM prepričava gotove činjenice. Limit Groq-a je po modelu, pa se posle
 * greške ili neispravnog teksta pokušava sledeći model.
 */
@Injectable()
export class ExplanationWriter {
  private readonly logger = new Logger(ExplanationWriter.name);
  private readonly groq: Groq;
  private readonly models: string[];

  constructor(config: ConfigService) {
    this.models = [
      ...new Set([
        config.getOrThrow<string>('GROQ_MODEL'),
        config.getOrThrow<string>('GROQ_FALLBACK_MODEL'),
      ]),
    ];
    this.groq = new Groq({
      apiKey: config.getOrThrow<string>('GROQ_API_KEY'),
      timeout: config.getOrThrow<number>('GROQ_TIMEOUT_MS'),
      maxRetries: config.getOrThrow<number>('GROQ_MAX_RETRIES'),
    });
  }

  /** `null` kada nijedan model nije dao ispravan tekst. */
  async write(facts: SimulationFacts): Promise<WrittenExplanation | null> {
    for (const model of this.models) {
      try {
        const sections = await this.ask(model, facts);
        if (sections) return { sections, model };
      } catch (error: unknown) {
        this.logger.warn(`Model ${model}: ${describeError(error)}`);
      }
    }
    return null;
  }

  private async ask(
    model: string,
    facts: SimulationFacts,
  ): Promise<ExplanationSection[] | null> {
    const completion = await this.groq.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `ZAKLJUČAK: ${facts.summary}\n\nČINJENICE:\n${toMarkdown(facts.sections)}`,
        },
      ],
      temperature: 0.3,
      max_tokens: MAX_TOKENS,
    });
    const text = stripReasoning(completion.choices[0]?.message?.content ?? '');
    const sections = parseSections(text);
    const problem = sections
      ? findProblem(sections, facts)
      : 'nedostaju traženi odeljci';
    if (problem) {
      this.logger.warn(`Model ${model}: tekst odbijen, ${problem}`);
      return null;
    }
    return sections;
  }
}
