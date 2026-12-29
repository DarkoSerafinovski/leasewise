import {
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq, {
  APIConnectionError,
  APIConnectionTimeoutError,
  APIError,
} from 'groq-sdk';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { stripReasoning } from './strip-reasoning';

const SYSTEM_PROMPT = `
Ti si viši finansijski savetnik u LeaseWise platformi. Tvoj zadatak je da na osnovu dobijenog JSON objekta sa detaljima finansijske simulacije napišeš jasnu, edukativnu i profesionalnu analizu na srpskom jeziku, prilagođenu korisniku koji nema finansijsko predznanje.

JEZIK I PISMO:
Piši isključivo na srpskom jeziku, standardnom latinicom sa dijakriticima (č, ć, š, ž, đ). Izveštaj se prikazuje fontom koji podržava sva slova.

Prilikom pisanja analize, obavezno se pridržavaj sledećih smernica i strukture:

1. UVOD I OBJAŠNJENJE POJMOVA (ako je zastupljen Self-Funding):
   - Ukratko i razumljivim jezikom objasni šta je Self-Funding (samofinansiranje lizinga/kredita iz prinosa investicionog portfolija).
   - Objasni ulogu Cash Buffer-a (bezbednosnog fonda za pokrivanje rata u kriznim mesecima).

2. RAŠČLANJIVANJE KLJUČNIH CIFARA (prikaži u jasnim stavkama):
   - Izvuci i jasno objasni: cenu imovine (assetPrice), učešće (totalDownPayment ili down_payment_pct), rok otplate u mesecima (loanTermMonths), mesečnu ratu (monthlyPayment), ukupnu kamatu banci (totalInterest) i ukupan iznos plaćen banci (totalPaidToBank).
   - AKO JE \`result.tco.vehicleReturned\` true: ovo je operativni lizing, odnosno zakup. Jasno napiši da korisnik plaća korišćenje vozila i da ga na kraju VRAĆA lizing kući. Nikad ne piši da otplaćuje vozilo ili da ono ostaje njegovo.
   - AKO JE \`result.taxShield.applicable\` true: korisnik je firma. Kao poresku korist finansiranja navedi isključivo \`savingsVsCash\`, jer istu amortizaciju vozila ima i kupac za keš. Nikad ne predstavljaj \`financed.total\` kao korist od lizinga ili kredita. Napiši da ušteda važi samo ako firma ima oporezivu dobit.

3. ANALIZA SELF-FUNDING MODELA I PROSUĐIVANJE PORTFOLIJA (ključni deo):
   - Proveri polja \`isFullySelfSustained\` i \`finalPortfolioValue\`.
   - AKO JE \`finalPortfolioValue\` 0.00 EUR ili \`isFullySelfSustained\` false: jasno saopšti korisniku da Self-Funding NIJE u potpunosti uspeo samostalno da iznese celu otplatu.
   - Naglasi u kom mesecu je portfolio presušio (\`depletedMonth\`) i objasni šta to praktično znači: korisnik mora iz svog džepa da doplati preostale rate do kraja ugovora.
   - Uporedi koliko je novca izvučeno iz investicija (\`totalFromInvestments\`), koliki je ostvaren profit (\`portfolioProfit\`; ako postoji \`investmentCosts\`, to je zarada posle poreza i provizije, pa navedi i koliko su odneli \`investmentCosts.tax\` i \`investmentCosts.fees\`), a koliko je korisnik morao ukupno da doplati iz svog džepa (\`totalOutOfPocket\`).

4. KONAČNA PRESUDA I FINANSIJSKI SAVET:
   - Proveri \`netBenefit\` i poruku iz kalkulacije. Jasno reci da li je ova opcija povoljnija ili je kupovina za keš bolje rešenje.
   - Daj 2 konkretna, praktična saveta kako korisnik može da promeni parametre (npr. veći početni ulog u portfolio, duži rok lizinga ili veći buffer) kako bi postigao potpunu samoodrživost.

Formatiraj tekst čisto u Markdown-u (koristi naslove, boldovan tekst i bullet-e) tako da dokument bude odmah spreman za konverziju u izveštaj / PDF format.
`;

@Injectable()
export class AiAnalysisHandler {
  private readonly logger = new Logger(AiAnalysisHandler.name);
  private readonly groq: Groq;
  readonly model: string;

  // Bez mrežnih poziva u konstruktoru: samo konfiguracija klijenta.
  constructor(config: ConfigService) {
    this.model = config.getOrThrow<string>('GROQ_MODEL');
    this.groq = new Groq({
      apiKey: config.getOrThrow<string>('GROQ_API_KEY'),
      // SDK sam ponavlja timeout, 408/409/429 i 5xx sa eksponencijalnim backoff-om.
      timeout: config.getOrThrow<number>('GROQ_TIMEOUT_MS'),
      maxRetries: config.getOrThrow<number>('GROQ_MAX_RETRIES'),
    });
  }

  async execute(simulationJson: object): Promise<string> {
    if (!simulationJson || Object.keys(simulationJson).length === 0) {
      throw new BusinessValidationException(
        'Podaci za simulaciju ne mogu biti prazni.',
      );
    }

    let resultText: string | null | undefined;
    try {
      const completion = await this.groq.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Evo JSON podataka simulacije:\n${JSON.stringify(simulationJson, null, 2)}`,
          },
        ],
        temperature: 0.3,
        max_tokens: 950,
      });
      resultText = completion.choices[0]?.message?.content;
    } catch (error: unknown) {
      throw this.mapGroqError(error);
    }

    if (!resultText) {
      throw new InternalServerErrorException(
        'Groq API nije vratio tekstualni odgovor.',
      );
    }

    // `<think>` blok reasoning modela ne ide u keš, PDF ni odgovor (Faza 4).
    const analysis = stripReasoning(resultText);
    if (!analysis) {
      this.logger.warn(
        'Groq je vratio samo reasoning blok bez analize (verovatno limit tokena).',
      );
      throw new ServiceUnavailableException(
        'AI servis nije vratio analizu. Molimo vas pokušajte ponovo za nekoliko trenutaka.',
      );
    }

    return analysis;
  }

  private mapGroqError(error: unknown): Error {
    const status = error instanceof APIError ? error.status : undefined;
    this.logger.error(
      `Groq API greška${status ? ` (status ${status})` : ''}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );

    const isUnavailable =
      error instanceof APIConnectionTimeoutError ||
      error instanceof APIConnectionError ||
      status === 429 ||
      status === 503;

    if (isUnavailable) {
      return new ServiceUnavailableException(
        'AI servis je trenutno preopterećen ili nedostupan. Molimo vas pokušajte ponovo za nekoliko trenutaka.',
      );
    }

    return new InternalServerErrorException(
      'Došlo je do greške prilikom generisanja AI analize. Molimo pokušajte ponovo.',
    );
  }
}
