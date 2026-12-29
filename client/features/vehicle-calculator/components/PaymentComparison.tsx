import { formatEuros } from "../format";
import type {
  PaymentOptionKey,
  VehicleCostResult,
} from "../types/vehicle-cost";
import styles from "../page/calculator.module.css";

export const PAYMENT_LABELS: Record<PaymentOptionKey, string> = {
  cash: "Keš",
  loan: "Kredit",
  financial_lease: "Finansijski lizing",
  operating_lease: "Operativni lizing",
};

export function PaymentComparison({ result }: { result: VehicleCostResult }) {
  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Način plaćanja</th>
            <th scope="col">Odmah</th>
            <th scope="col">Rata</th>
            <th scope="col">Rata i troškovi mesečno</th>
            <th scope="col">Ukupan trošak</th>
          </tr>
        </thead>
        <tbody>
          {result.options.map((option) => {
            const isCheapest = option.key === result.cheapestOption;
            return (
              <tr key={option.key} data-cheapest={isCheapest || undefined}>
                <th scope="row">
                  {PAYMENT_LABELS[option.key]}
                  <span className={styles.rowNote}>
                    {isCheapest && <strong>Najmanji trošak. </strong>}
                    {option.keepsVehicle
                      ? "Auto ostaje vama."
                      : "Auto vraćate na kraju."}
                  </span>
                </th>
                <td data-label="Odmah">{formatEuros(option.upfront)}</td>
                <td data-label="Rata">
                  {option.key === "cash"
                    ? "Nema"
                    : formatEuros(option.monthlyPayment)}
                </td>
                <td data-label="Rata i troškovi mesečno">
                  {formatEuros(option.monthlyOutflow)}
                </td>
                <td data-label="Ukupan trošak" className={styles.total}>
                  {formatEuros(option.totalCost)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {result.operatingLeaseUnavailableReason && (
        <p className={styles.note}>{result.operatingLeaseUnavailableReason}</p>
      )}
    </>
  );
}
