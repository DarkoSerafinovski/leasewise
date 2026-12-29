import { getContractRatePct } from "@/features/financial-products/contract-rate";
import { formatMoney, formatMonths, formatPercent } from "@/lib/format";
import {
  AssetType,
  type FinancialProductDetails,
} from "../types/product-details-types";

type Fact = [label: string, value: string, note?: string];

function Facts({ title, facts }: { title: string; facts: Fact[] }) {
  return (
    <section>
      <h2 className="border-b-2 border-foreground pb-3 text-2xl font-extrabold tracking-tight">
        {title}
      </h2>
      <dl>
        {facts.map(([label, value, note]) => (
          <div
            key={label}
            className="grid grid-cols-[1fr_auto] gap-x-6 border-b border-border py-3"
          >
            <dt>{label}</dt>
            <dd className="text-right text-lg font-bold">{value}</dd>
            {note && (
              <dd className="col-span-2 max-w-prose text-subtle">{note}</dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Uslovi proizvoda za čitanje; menja ih samo admin, u `ProductEditForm`. */
export function ProductTerms({
  product,
  showTax,
  isBusiness,
}: {
  product: FinancialProductDetails;
  /** Poreska pravila se odnose samo na pravna lica. */
  showTax: boolean;
  /** Firmama granica ponude ne važi, već pokrivenost rata zaradom. */
  isBusiness: boolean;
}) {
  const { conditions, tax_rules: tax, eligibility_rules: rules } = product;
  const vehicleRule = rules.find(
    ({ asset_type, is_allowed }) =>
      asset_type === AssetType.VEHICLE && is_allowed,
  );
  const index = conditions.is_variable ? conditions.index_rate_ref : null;

  const terms: Fact[] = [
    [
      index ? "Promenljiva kamata" : "Fiksna kamata",
      formatPercent(getContractRatePct(conditions)),
      index
        ? `${formatPercent(conditions.nominal_interest_rate)} banke i ${formatPercent(index.current_value)} za ${index.name}. Rata se menja kada se promeni ${index.name}.`
        : undefined,
    ],
    [
      "EKS",
      formatPercent(conditions.effective_interest_rate),
      "Kamata zajedno sa troškovima, za poređenje ponuda.",
    ],
    ["Najmanje učešće", formatPercent(conditions.min_down_payment_pct)],
    ["Najduži rok", formatMonths(conditions.max_tenure_months)],
    ["Trošak obrade", formatPercent(conditions.processing_fee_pct)],
    isBusiness
      ? [
          "Pokrivenost rata",
          "bar 1,25 puta",
          "Toliko puta zarada firme treba da pokrije sve rate. Okvirno, zavisi od banke.",
        ]
      : [
          "Granica zaduženosti",
          formatPercent(Number(product.max_dti_allowed) * 100),
          "Toliko prihoda najviše sme da ide na sve vaše rate zajedno.",
        ],
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
      <Facts title="Uslovi" facts={terms} />
      <div className="space-y-10">
        {vehicleRule && (
          <Facts
            title="Za koja vozila"
            facts={[
              [
                "Cena od",
                formatMoney(vehicleRule.min_asset_value, product.currency),
              ],
              [
                "Cena do",
                formatMoney(vehicleRule.max_asset_value, product.currency),
              ],
              ["Najveća starost", `${vehicleRule.max_asset_age ?? "-"} god.`],
            ]}
          />
        )}
        {showTax && (
          <Facts
            title="Za pravna lica"
            facts={[
              ["Odbitak PDV-a", formatPercent(tax.vat_deductible_pct)],
              [
                "Priznat trošak",
                formatPercent(tax.expense_recognition_pct),
                "Deo kamate, a kod operativnog lizinga deo zakupnine, koji umanjuje osnovicu za porez na dobit.",
              ],
              [
                "Ubrzana amortizacija",
                tax.depreciation_acceleration_allowed ? "Da" : "Ne",
              ],
              ["Vodi se van bilansa", tax.is_off_balance_sheet ? "Da" : "Ne"],
            ]}
          />
        )}
      </div>
    </div>
  );
}
