import {
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import Groq from 'groq-sdk';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class AiAnalysisHandler {
  private groq: Groq;

  constructor() {
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    // Dodat 'void' i '.catch()' da ESLint bude zadovoljan
    void this.groq.models
      .list()
      .then((models) => {
        console.log(
          '--- DOSTUPNI GROQ MODELI ---',
          models.data.map((m) => m.id),
        );
      })
      .catch((err) => {
        console.error(
          'Greska pri dohvatanju Groq modela:',
          err?.message || err,
        );
      });
  }

  async execute(simulationJson: Record<string, any>): Promise<string> {
    if (!simulationJson || Object.keys(simulationJson).length === 0) {
      throw new BusinessValidationException(
        'Podaci za simulaciju ne mogu biti prazni.',
      );
    }

    const systemPrompt = `
Ti si viši finansijski savetnik u LeaseWise platformi. Tvoj zadatak je da na osnovu dobijenog JSON objekta sa detaljima finansijske simulacije napišeš jasnu, edukativnu i profesionalnu analizu na srpskom jeziku, prilagođenu korisniku koji nema finansijsko predznanje.

VAŽNO PRAVILO ZA JEZIK I PISMO:
Celokupan tekst piši isključivo na srpskom jeziku koristeći "ćelavu" latinicu. NIKADA nemoj koristiti slova sa kvačicama (č, ć, š, ž, đ), već ih uvek zameni osnovnim slovima (c, c, s, z, dj). Na primer: umesto "učešće" piši "ucesce", umesto "mesečnu" piši "mesecnu", umesto "izveštaj" piši "izvestaj", umesto "rešenje" piši "resenje".

Prilikom pisanja analize, obavezno se pridržavaj sledećih smernica i strukture:

1. UVOD I OBJAŠNJENJE POJMOVA (Ako je zastupljen Self-Funding):
   - Ukratko i narodskim jezikom objasni sta je Self-Funding (samofinansiranje lizinga/kredita iz prinosa investicionog portfolija).
   - Objasni ulogu Cash Buffer-a (bezbednosnog fonda za pokrivanje rata u kriznim mesecima).

2. RAŠČLANJIVANJE KLJUČNIH CIFARA (Prikaži u jasnim stavkama):
   - Izvuci i jasno objasni: cenu imovine (assetPrice), ucesce (totalDownPayment ili down_payment_pct), rok otplate u mesecima (loanTermMonths), mesecnu ratu (monthlyPayment), ukupnu kamatu banci (totalInterest) i ukupan iznos placen banci (totalPaidToBank).

3. ANALIZA SELF-FUNDING MODELA I PROSUDAVANJE PORTFOLIJA (Ključni deo):
   - Proveri polja \`isFullySelfSustained\` i \`finalPortfolioValue\`.
   - AKO JE \`finalPortfolioValue\` 0.00 EUR ili \`isFullySelfSustained\` false: Jasno saopsti korisniku da Self-Funding NIJE u potpunosti uspeo samostalno da iznese celu otplatu.
   - Naglasi u kom mesecu je portfolio presusio (\`depletedMonth\`) i objasni sta to prakticno znaci: korisnik mora iz svog dzepa da doplati preostale rate do kraja ugovora!
   - Uporedi koliko je novca izvuceno iz investicija (\`totalFromInvestments\`), koliki je ostvaren profit (\`portfolioProfit\`), a koliko je korisnik morao ukupno da doplati iz svog dzepa (\`totalOutOfPocket\`).

4. KONAČNA PRESUDA I FINANSIJSKI SAVET:
   - Proveri \`netBenefit\` i poruku iz kalkulacije. Jasno reci da li je ova opcija povoljnija ili je kupovina za kes bolje resenje.
   - Daj 2 konkretna, prakticna saveta kako korisnik moze da promeni parametre (npr. veci pocetni ulog u portfolio, duzi rok lizinga ili veci buffer) kako bi postigao potpunu samoodrzivost.

Formatiraj tekst cisto u Markdown-u (koristi naslove, boldovan tekst i bullet-e) tako da dokument bude odmah spreman za konverziju u izvestaj / PDF format.
`;

    try {
      const completion = await this.groq.chat.completions.create({
        model: 'qwen/qwen3.8-27b',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: `Evo JSON podataka simulacije:\n${JSON.stringify(simulationJson, null, 2)}`,
          },
        ],
        temperature: 0.3,
        max_tokens: 950,
      });

      const resultText = completion.choices[0]?.message?.content;

      if (!resultText) {
        throw new InternalServerErrorException(
          'Groq API nije vratio tekstualni odgovor.',
        );
      }

      return resultText;
    } catch (error: any) {
      console.error('Groq API Error:', error);

      const isRateLimitedOrOverloaded =
        error?.status === 429 ||
        error?.status === 503 ||
        error?.message?.includes('rate limit') ||
        error?.message?.includes('overloaded');

      if (isRateLimitedOrOverloaded) {
        throw new ServiceUnavailableException(
          'AI servis je trenutno preopterećen usled velike posećenosti. Molimo vas pokušajte ponovo za nekoliko trenutaka.',
        );
      }

      // Za sve ostale neočekivane greške
      throw new InternalServerErrorException(
        'Došlo je do greške prilikom generisanja AI analize. Molimo pokušajte ponovo.',
      );
    }
  }
}
