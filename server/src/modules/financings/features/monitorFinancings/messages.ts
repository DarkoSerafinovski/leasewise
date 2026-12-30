import type { Notification } from 'src/common/entities/notification.entity';
import type {
  CurrentDebt,
  RefinancingChoice,
} from 'src/common/finance/refinancing';

export type Message = Pick<Notification, 'title' | 'body'>;

const money = (value: number) =>
  `${Math.round(value).toLocaleString('sr-Latn-RS')} €`;

const percent = (value: number) =>
  `${value.toLocaleString('sr-Latn-RS', { maximumFractionDigits: 2 })}%`;

export function describeRefinancing(
  name: string,
  best: RefinancingChoice,
): Message {
  return {
    title: `Refinansiranje bi vam uštedelo oko ${money(best.saving)}`,
    body: `${name}: ${best.providerName} ima ${best.isVariable ? 'promenljivu' : 'fiksnu'} kamatu od ${percent(best.annualRatePct)}. Za isti dug i isti broj rata, rata bi bila oko ${money(best.monthlyPayment)}. Ušteda je procena do kraja otplate, posle naknade za prevremenu otplatu i obrade novog kredita. Pre odluke tražite tačan iznos od svoje banke ili lizing kuće.`,
  };
}

export function describeRateChange(
  name: string,
  beforePct: number,
  current: CurrentDebt,
): Message {
  const direction = current.annualRatePct > beforePct ? 'porasla' : 'pala';
  return {
    title: `Kamata je ${direction} na oko ${percent(current.annualRatePct)}`,
    body: `${name}: pre toga je bila oko ${percent(beforePct)}. Rata bi sada bila oko ${money(current.monthlyPayment)}. Kada se nova kamata primenjuje, piše u vašem ugovoru.`,
  };
}
