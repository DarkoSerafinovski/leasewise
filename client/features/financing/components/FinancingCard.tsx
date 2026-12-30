import { Button } from "@/components/ui/Button";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { formatDate, formatMoney, formatPercent } from "@/lib/format";
import type { Financing } from "../types/financing";

const money = (value: number) => formatMoney(Math.round(value));

type Current = NonNullable<Financing["current"]>;
type Best = NonNullable<Financing["best"]>;

/** Koliko se još plaća, sada i uz novu ponudu; trake kreću od nule. */
function CostBars({ current, best }: { current: Current; best: Best }) {
  const now = current.monthlyPayment * current.monthsLeft;
  const rows = [
    { label: "Ako ništa ne menjate", value: now, color: "bg-border-strong" },
    {
      label: `Uz ${best.providerName}, sa svim naknadama`,
      value: now - best.saving,
      color: "bg-primary",
    },
  ];
  const max = Math.max(...rows.map(({ value }) => value));
  return (
    <dl className="space-y-4">
      {rows.map(({ label, value, color }) => (
        <div key={label}>
          <div className="flex justify-between gap-4">
            <dt>{label}</dt>
            <dd className="font-bold whitespace-nowrap">{money(value)}</dd>
          </div>
          <div
            aria-hidden="true"
            className={`mt-1.5 h-5 ${color}`}
            style={{ width: `${(value / max) * 100}%` }}
          />
        </div>
      ))}
    </dl>
  );
}

function getVerdict({ best, limitRatePct, index }: Financing): {
  title: string;
  text: string;
} {
  if (best?.isWorthwhile) {
    return {
      title: `${money(best.saving)} manje do kraja`,
      text: `Ako dug zatvorite kreditom koji nudi ${best.providerName}, uz ${best.isVariable ? "promenljivu" : "fiksnu"} kamatu od ${formatPercent(best.annualRatePct)}. Rata bi bila ${money(best.monthlyPayment)}.`,
    };
  }
  if (best && best.saving > 0) {
    return {
      title: "Zadržite ovo što imate",
      text: `Najbolja ponuda bi vam uštedela samo ${money(best.saving)} do kraja, a to je premalo za posao oko novog kredita.`,
    };
  }
  return {
    title: "Zadržite ovo što imate",
    text:
      limitRatePct === null
        ? "Naknade bi pojele svu uštedu, pa se refinansiranje ne isplati ni uz jednu kamatu."
        : `Refinansiranje se isplati tek uz kamatu ispod ${formatPercent(limitRatePct)}, a među ponudama koje smo uporedili takve nema.${index ? "" : " Ponude sa promenljivom kamatom ne računamo, jer bi rata mogla da poraste."}`,
  };
}

function getFacts(
  financing: Financing,
  current: Current,
): Array<[label: string, value: string, hint?: string]> {
  const { index, annualRatePct } = financing;
  return [
    ["Preostali dug", money(current.remainingDebt)],
    ["Rata", money(current.monthlyPayment)],
    ["Ostalo rata", String(current.monthsLeft)],
    [
      "Kamata",
      formatPercent(annualRatePct),
      index ? `Uz ${index.name}, sada ${formatPercent(index.value)}` : "Fiksna",
    ],
    ["Kamata do kraja", money(current.interestLeft)],
    [
      "Naknada ako vratite sve danas",
      current.exitFee === 0 ? "nema je" : `najviše ${money(current.exitFee)}`,
    ],
  ];
}

export function FinancingCard({
  financing,
  onEdit,
  onDelete,
}: {
  financing: Financing;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { name, productType, current, best } = financing;
  const verdict = getVerdict(financing);

  return (
    <li className="border-t-2 border-foreground pt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl leading-tight font-extrabold tracking-tight wrap-break-word">
            {name}
          </h2>
          <p className="mt-1 text-subtle">
            {PRODUCT_TYPES[productType]}, stanje uneto{" "}
            {formatDate(financing.enteredAt)}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" onClick={onEdit}>
            Izmenite<span className="sr-only">: {name}</span>
          </Button>
          <Button variant="danger-soft" size="sm" onClick={onDelete}>
            Obrišite<span className="sr-only">: {name}</span>
          </Button>
        </div>
      </div>

      {current ? (
        <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-2">
          <div>
            <p className="text-4xl leading-none font-extrabold tracking-tight text-balance">
              {verdict.title}
            </p>
            <p className="mt-3 max-w-prose text-lg">{verdict.text}</p>
            {best?.isWorthwhile && (
              <>
                <div className="mt-6">
                  <CostBars current={current} best={best} />
                </div>
                <p className="mt-4 max-w-prose text-subtle">
                  Uračunato je: obrada novog kredita {money(best.newLoanFee)}
                  {current.exitFee > 0 &&
                    ` i naknada za prevremenu otplatu ${money(current.exitFee)}`}
                  . Pre odluke tražite tačne iznose od obe strane.
                </p>
              </>
            )}
          </div>
          <dl>
            {getFacts(financing, current).map(([label, value, hint]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-4 border-b border-border py-3"
              >
                <dt className="text-subtle">{label}</dt>
                <dd className="text-right">
                  <span className="block text-lg font-bold">{value}</span>
                  {hint && <span className="text-sm text-subtle">{hint}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <p className="mt-5 text-lg">
          Po unetom planu ste sve otplatili. Ako još plaćate, unesite novo
          stanje.
        </p>
      )}
      {current && financing.index && (
        <p className="mt-4 max-w-prose text-sm text-muted-foreground">
          Kamata prati {financing.index.name}
          {financing.index.sourcePeriod
            ? `, prosek Evropske centralne banke za ${financing.index.sourcePeriod.split("-").reverse().join("/")}`
            : ""}
          . Vaš ugovor je možda usklađuje drugog dana, pa povremeno unesite novo
          stanje.
        </p>
      )}
    </li>
  );
}
