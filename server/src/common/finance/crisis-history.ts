/**
 * Stvarna mesečna kretanja u dve krize, u %, preračunata u evre (cene na kraju
 * meseca, sa dividendama i kuponima; izvor Yahoo Finance, preuzeto 29. 12. 2026).
 * Podaci su istorijski, pa se ne osvežavaju.
 */
export type CrisisSeries =
  | 'equity'
  | 'bonds'
  | 'gold'
  | 'commodity'
  | 'crypto'
  | 'cash';

export interface HistoricalCrisis {
  key: 'crisis_2008' | 'crisis_2020';
  label: string;
  months: number;
  /** Meseci koji nedostaju na kraju računaju se bez promene. */
  returnsPct: Record<CrisisSeries, number[]>;
}

export const HISTORICAL_CRISES: HistoricalCrisis[] = [
  {
    key: 'crisis_2008',
    label: 'Kriza kao 2008.',
    // Od novembra 2007. do oktobra 2010.
    months: 36,
    returnsPct: {
      // S&P 500 (SPY).
      equity: [
        -5.3, -0.5, -7.7, -4.7, -4.5, 5.7, 1.9, -9.5, 0.1, 7.8, -5.6, -7.4,
        -6.8, -8.4, -0.1, -9.5, 3.7, 10, -0.8, 0.5, 5.8, 3.1, 1.3, -2.4, 4, 7,
        -0.5, 4.9, 7.1, 3.2, -0.4, -4.7, 0.2, -1.7, 1.3, 2.7,
      ],
      // Obveznice evropskih firmi (IBCS); za prva tri meseca nema cena. Državne
      // su prošle bolje, pa je ovo oprezna pretpostavka.
      bonds: [
        0, 0, 0, -0.3, 0, -0.1, -1.4, -1.5, 0.4, -0.2, -3.2, 0.1, 1.4, 7, -3.4,
        -1.1, -0.6, 3.2, 0.1, 1.2, 2.3, -1.2, 1, 0.2, 0.1, 0, 0.7, -0.2, 0.8,
        0.7, -1.3, 0.5, 1.1, 0.7, -0.7, -0.4,
      ],
      // Zlato (GLD).
      gold: [
        -3.2, 7.3, 8.9, 3, -9.4, -3.3, 1.3, 3.2, -0.5, -3.7, 8.5, -6.9, 12.8,
        -2.3, 14.8, 2.8, -6.7, -3.2, 3.3, -4.7, 0.8, -0.5, 3.6, 3.2, 10.5, -2.6,
        1.9, 5.1, 0.5, 7.6, 11.5, 2.8, -11, 8.8, -2.6, 2.6,
      ],
      // Ostale robe (DBC).
      commodity: [
        -2.1, 7.4, 1.1, 8.8, -4.5, 7, 7.3, 9.1, -8.9, -0.8, -6.4, -16.9, -12.2,
        -12.3, 4, -4.3, 0.2, 0, 9, -2.1, 0.3, -4.6, -2.4, 6.4, 2.4, 4.8, -4.8,
        6, 0.5, 5.6, -2.8, -1.3, -0.5, -0.1, 0.9, 3.3,
      ],
      // Kripto tada nije postojao: bitkoin od januara 2018. do dna u januaru
      // 2019, bez kasnijeg oporavka.
      crypto: [
        -30.2, 3.6, -33.6, 35.2, -16.2, -14.5, 21.5, -8.9, -5.9, -2.2, -36.4,
        -8.2, -7.3,
      ],
      cash: [],
    },
  },
  {
    key: 'crisis_2020',
    label: 'Kriza kao 2020.',
    // Od februara do jula 2020. Kasniji rast (posebno kripta) nije kriza, pa bi
    // ulepšao ishod.
    months: 6,
    returnsPct: {
      equity: [-7.9, -12.5, 14.3, 2.6, 0.5, 0.3],
      bonds: [-0.9, -6.6, 4.8, -0.1, 1.4, 1.2],
      gold: [-0.6, -0.2, 8.8, 0.4, 1.5, 5],
      commodity: [-6.7, -17.3, -1.7, 5.8, 3.2, -0.4],
      crypto: [-7.5, -25.1, 35.5, 7.6, -4.4, 18.2],
      cash: [],
    },
  },
];

export interface CrisisAllocation {
  asset_class?: string | null;
  name?: string;
  allocation_pct: number;
}

/** Nepoznata klasa se računa kao akcije, jer su najčešće i najviše padaju. */
function getSeries({ asset_class, name }: CrisisAllocation): CrisisSeries {
  switch (asset_class) {
    case 'FIXED_INCOME':
      return 'bonds';
    case 'CASH':
      return 'cash';
    case 'CRYPTO':
      return 'crypto';
    case 'COMMODITY':
      return /gold|zlat/i.test(name ?? '') ? 'gold' : 'commodity';
    default:
      return 'equity';
  }
}

/** Mesečni prinosi portfolija u krizi, kao decimalni brojevi. */
export function getPortfolioReturns(
  crisis: HistoricalCrisis,
  allocations: CrisisAllocation[],
): number[] {
  const total = allocations.reduce(
    (sum, item) => sum + Number(item.allocation_pct),
    0,
  );
  if (!(total > 0)) return [];
  return Array.from({ length: crisis.months }, (_, month) =>
    allocations.reduce((sum, item) => {
      const change = crisis.returnsPct[getSeries(item)][month] ?? 0;
      return sum + (Number(item.allocation_pct) / total) * (change / 100);
    }, 0),
  );
}
