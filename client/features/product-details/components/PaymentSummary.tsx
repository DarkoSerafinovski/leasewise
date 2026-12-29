import { formatMoney, formatPercent } from "@/lib/format";
import styles from "./product.module.css";

interface PaymentSummaryProps {
  price: number;
  downPaymentPct: number;
  months: number;
  monthlyPayment: number;
  processingFeePct: number;
  isRental: boolean;
}

/** Sve što korisnik plati do kraja, u odnosu na cenu vozila. */
export function PaymentSummary({
  price,
  downPaymentPct,
  months,
  monthlyPayment,
  processingFeePct,
  isRental,
}: PaymentSummaryProps) {
  const downPayment = (price * downPaymentPct) / 100;
  const fee = ((price - downPayment) * processingFeePct) / 100;
  const total = downPayment + monthlyPayment * months + fee;
  const rows = [
    { label: `Učešće, ${formatPercent(downPaymentPct)}`, value: downPayment },
    {
      label: `Rate, ${months} × ${formatMoney(monthlyPayment)}`,
      value: monthlyPayment * months,
    },
    { label: "Trošak obrade", value: fee },
  ];

  return (
    <section className="border-2 border-foreground p-5 sm:p-7">
      <h2 className="text-3xl font-extrabold tracking-tight">
        Platićete ukupno {formatMoney(Math.round(total))}
      </h2>
      <p className="mt-2 text-lg text-subtle">
        {isRental
          ? "Vozilo na kraju vraćate, pa ovo pokriva samo njegovo korišćenje."
          : `To je ${formatMoney(Math.round(total - price))} više od cene vozila.`}
      </p>
      <dl className="mt-6 space-y-4">
        {rows.map(({ label, value }) => (
          <div key={label} className="grid grid-cols-[1fr_auto] gap-x-4">
            <dt>{label}</dt>
            <dd className="text-lg font-bold">
              {formatMoney(Math.round(value))}
            </dd>
            <span
              aria-hidden="true"
              className={styles.bar}
              style={{ width: `${(value / total) * 100}%` }}
            />
          </div>
        ))}
      </dl>
    </section>
  );
}
