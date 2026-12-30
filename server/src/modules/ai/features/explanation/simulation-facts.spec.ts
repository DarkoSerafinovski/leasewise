import type { Simulation } from 'src/common/entities/simulation.entity';
import { findProblem, parseSections, toMarkdown } from './explanation-text';
import { buildSimulationFacts } from './simulation-facts';

const COST = { processingFee: 200 };

/** Isti oblik kao iz baze: decimale su tekst, a uvidi JSON. */
function simulation(
  advantage: number,
  overrides: Record<string, unknown> = {},
  result: Record<string, unknown> = {},
): Simulation {
  return {
    id: 'sim-1',
    user: { email: 'ime.prezime@example.com' },
    user_id: 'tajni-id',
    asset: { name: 'Škoda Octavia' },
    product: { product_type: 'FINANCIAL_LEASE' },
    simulationType: 'financed',
    loanTermMonths: 60,
    result: {
      id: 'res-1',
      assetPrice: '25000.00',
      totalDownPayment: '5000.00',
      monthlyPayment: '395.12',
      totalInterest: '3707.00',
      netBenefit: String(advantage + 200),
      tco: {
        ...COST,
        scenarios: {
          cash: { economicCost: 20_000 },
          financed: { economicCost: 20_000 - advantage },
          self_funding: { economicCost: 20_000 - advantage },
        },
      },
      ...result,
    },
    selfFundingProgram: null,
    ...overrides,
  } as unknown as Simulation;
}

const recommendations = (cautious: number) => ({
  expectedReturnPct: 6.8,
  cautiousReturnPct: 3.4,
  requiredReturn: { beatCashPct: 6.1, payInstallmentsPct: null },
  downPayments: [{ isChosen: true, cautiousAdvantageVsCash: cautious }],
  terms: { comparedAtMonth: 60, variants: [] },
  remedies: null,
});

const textOf = (value: Simulation) => {
  const facts = buildSimulationFacts(value);
  return `${facts.summary}\n${toMarkdown(facts.sections)}`;
};

describe('buildSimulationFacts', () => {
  it.each([
    [1270, 'better', 'imate 1.270 € više nego'],
    [-850, 'worse', 'imate 850 € manje nego'],
    [0.4, 'equal', 'imate isto kao'],
  ])('razlika %d → %s', (advantage, outcome, text) => {
    const facts = buildSimulationFacts(simulation(advantage));
    expect(facts.outcome).toBe(outcome);
    expect(facts.summary).toContain(text);
  });

  it('zarada umanjena za trošak finansiranja daje razliku do keša', () => {
    const text = textOf(simulation(1270));
    expect(text).toContain('Finansiranje košta 3.907 €');
    expect(text).toContain('donosi 5.177 € više');
    expect(5177 - 3907).toBe(1270);
  });

  it('starija simulacija bez uvida koristi netBenefit', () => {
    const facts = buildSimulationFacts(
      simulation(0, {}, { tco: null, netBenefit: '-872.66' }),
    );
    expect(facts.summary).toContain('873 € manje');
    expect(facts.sections[1].paragraphs[0]).toContain('niko ne garantuje');
    expect(facts.sections.every((s) => s.paragraphs.length > 0)).toBe(true);
  });

  it('zakup: vozilo se vraća, a trošak nije kamata', () => {
    const base = simulation(-500);
    const text = textOf(
      simulation(
        -500,
        { product: { product_type: 'OPERATING_LEASE' } },
        { tco: { ...base.result.tco, vehicleReturned: true } },
      ),
    );
    expect(text).toContain('Uz operativni lizing');
    expect(text).toContain('vozilo na kraju vraćate');
    expect(text).not.toContain('to su kamata');
  });

  it('self-funding: iscrpljen portfolio i lošiji ishodi', () => {
    const text = textOf(
      simulation(
        -500,
        {
          simulationType: 'self_funding',
          selfFundingProgram: {
            bufferMonths: 3,
            isFullySelfSustained: false,
            depletedMonth: 42,
          },
        },
        {
          riskAnalysis: {
            monteCarlo: {
              mode: 'correlated',
              successProbabilityPct: 13.2,
              totalShortfall: { p90: 7706 },
            },
          },
        },
      ),
    );
    expect(text).toContain('troši do kraja u 42. mesecu');
    expect(text).toContain('u 13% njih');
    expect(text).toContain('bar 7.706 €');
  });

  it('kriza: pad i ishod, ali ne koliko meseci traje ušteđevina', () => {
    const text = textOf(
      simulation(
        500,
        {},
        {
          crisisTest: {
            scenarios: [
              {
                key: 'crisis_2008',
                dropPct: 43.8,
                advantageVsCash: -13137,
                monthsCovered: 28,
                moneyAtLowest: 18432,
              },
            ],
          },
        },
      ),
    );
    expect(text).toContain(
      'vredi 43,8% manje, a na kraju imate 13.137 € manje nego uz keš',
    );
    expect(text).not.toContain('28');
    expect(text).not.toContain('18.432');
  });

  it('ne sadrži lične podatke, platu ni ušteđevinu', () => {
    const text = textOf(
      simulation(
        500,
        {},
        {
          suitability: {
            status: 'not_recommended',
            credit: {
              zone: 'over',
              dscr: null,
              minDscr: null,
              projectedDtiPct: 55,
              maxDtiAllowedPct: 45,
              existingMonthlyDebt: 333,
            },
            investment: { riskWithinTolerance: true },
            burden: { monthlyIncome: 1111, rateRise: null },
            warnings: ['Na profilu je ušteđevina 9.999 €.'],
          },
        },
      ),
    );
    expect(text).toContain('55% prihoda');
    expect(text).not.toMatch(/example|tajni-id|1\.111|9\.999|333/);
  });

  it.each([
    [1270, -300],
    [1270, 300],
    [-850, -2000],
    [0, 0],
  ])(
    'gotov tekst prolazi istu proveru kao tekst LLM-a (%d)',
    (advantage, cautious) => {
      const facts = buildSimulationFacts(
        simulation(
          advantage,
          {},
          { recommendations: recommendations(cautious) },
        ),
      );
      const parsed = parseSections(toMarkdown(facts.sections));
      expect(parsed).toEqual(facts.sections);
      expect(findProblem(facts.sections, facts)).toBeNull();
    },
  );
});
