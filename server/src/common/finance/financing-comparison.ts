import { ProductType } from 'src/common/entities/financial-product.entity';
import type { CashPrice } from './cash-price';
import type { RentalLimit } from './rental-limit';
import type { WealthTimelinePoint } from './wealth-timeline';

/**
 * Keš, kredit, finansijski i operativni lizing za isto vozilo, učešće i rok, po
 * tome koliko kupac ima na kraju.
 *
 * Svi kreću od istog novca kao izabrana ponuda. `cashBuyerMoney` je ono što bi
 * kupac za keš imao da ulaže tuđe rate, pa razlika te dve vrednosti pokazuje
 * koliko neko mesečno odvaja manje (i ulaže) ili više od izabrane ponude. Zato
 * je razlika do keša za svaku ponudu ista kao u njenoj sopstvenoj simulaciji.
 */
export type FinancingWay =
  | 'cash'
  | 'loan'
  | 'financial_lease'
  | 'operating_lease';

export const WAY_PRODUCT_TYPES: ReadonlyArray<
  [Exclude<FinancingWay, 'cash'>, ProductType]
> = [
  ['loan', ProductType.CASH_LOAN],
  ['financial_lease', ProductType.FINANCIAL_LEASE],
  ['operating_lease', ProductType.OPERATING_LEASE],
];

export interface ComparedOffer {
  way: Exclude<FinancingWay, 'cash'>;
  isChosen: boolean;
  productId: string;
  providerName: string | null;
  annualRatePct: number;
  isVariable: boolean;
  /** Učešće i trošak obrade. */
  upfront: number;
  monthlyPayment: number;
  totalInterest: number;
  vehicleReturned: boolean;
  /** Prvi mesec koji portfolio ne pokriva; samo kod self-fundinga. */
  depletedMonth: number | null;
  /** Samo za firme; nije uračunata u krajnje stanje. */
  taxSavingsVsCash: number | null;
  /** Stanje posle poslednje rate. */
  end: WealthTimelinePoint;
}

export interface ComparedWay {
  way: FinancingWay;
  isChosen: boolean;
  productId: string | null;
  providerName: string | null;
  annualRatePct: number | null;
  isVariable: boolean;
  upfront: number;
  monthlyPayment: number;
  totalInterest: number;
  vehicleReturned: boolean;
  depletedMonth: number | null;
  taxSavingsVsCash: number | null;
  /** 0 kada se vozilo vraća. */
  vehicleAtEnd: number;
  /** Može biti negativno kada je rata mnogo viša od rate izabrane ponude. */
  moneyAtEnd: number;
  totalAtEnd: number;
  advantageVsCash: number;
}

export interface FinancingComparison {
  months: number;
  /** Od onog sa kojim na kraju imate najviše. */
  ways: ComparedWay[];
  unavailable: Array<{ way: FinancingWay; reason: string }>;
  /** Do koje zakupnine se zakup isplati; starije simulacije ga nemaju. */
  rentalLimit?: RentalLimit | null;
  /** Šta kupac za keš propušta ili štedi; starije simulacije ga nemaju. */
  cashPrice?: CashPrice | null;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** `null` kada izabrana ponuda nije među njima ili vrednost vozila nije poznata. */
export function compareWays(
  assetPrice: number,
  offers: ComparedOffer[],
): Omit<
  FinancingComparison,
  'unavailable' | 'rentalLimit' | 'cashPrice'
> | null {
  const chosen = offers.find(({ isChosen }) => isChosen);
  if (!chosen || chosen.end.vehicleValue === null) return null;

  const vehicleValue = chosen.end.vehicleValue;
  const cashMoney = chosen.end.cashBuyerMoney;
  const cashTotal = vehicleValue + cashMoney;

  const financed = offers.map(({ end, ...offer }): ComparedWay => {
    const vehicleAtEnd = offer.vehicleReturned ? 0 : vehicleValue;
    const moneyAtEnd = end.financedMoney + cashMoney - end.cashBuyerMoney;
    const totalAtEnd = vehicleAtEnd + moneyAtEnd;
    return {
      ...offer,
      upfront: round(offer.upfront),
      vehicleAtEnd: round(vehicleAtEnd),
      moneyAtEnd: round(moneyAtEnd),
      totalAtEnd: round(totalAtEnd),
      advantageVsCash: round(totalAtEnd - cashTotal),
    };
  });
  const cash: ComparedWay = {
    way: 'cash',
    isChosen: false,
    productId: null,
    providerName: null,
    annualRatePct: null,
    isVariable: false,
    upfront: round(assetPrice),
    monthlyPayment: 0,
    totalInterest: 0,
    vehicleReturned: false,
    depletedMonth: null,
    taxSavingsVsCash: null,
    vehicleAtEnd: round(vehicleValue),
    moneyAtEnd: round(cashMoney),
    totalAtEnd: round(cashTotal),
    advantageVsCash: 0,
  };

  return {
    months: chosen.end.month,
    ways: [cash, ...financed].sort((a, b) => b.totalAtEnd - a.totalAtEnd),
  };
}
