import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatMonths, formatPercent } from "@/lib/format";
import type {
  AvailableOffer,
  PageOffers,
  PageTerms,
  PartnerPage,
} from "../types/page";

interface OfferListProps {
  page: PartnerPage;
  offers: PageOffers;
  terms: PageTerms;
}

/** Poruka koju kupac šalje sam, iz svog programa za email. */
function toEmailHref(email: string, offer: AvailableOffer, terms: PageTerms) {
  const type = PRODUCT_TYPES[offer.productType];
  const lines = [
    "Dobar dan,",
    "",
    "zanima me ova ponuda sa vaše strane:",
    `${offer.providerName}, ${type}`,
    `Cena vozila: ${formatEuros(terms.price)}`,
    `Učešće: ${formatPercent(terms.downPaymentPct)}`,
    `Rok: ${formatMonths(terms.months)}`,
    `Rata: ${formatEuros(offer.monthlyPayment)} mesečno`,
    "",
    "Molim vas da mi se javite.",
  ];
  const subject = `Upit: ${type}, ${formatEuros(terms.price)}`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`;
}

function OfferRow({
  page,
  offer,
  terms,
}: {
  page: PartnerPage;
  offer: AvailableOffer;
  terms: PageTerms;
}) {
  const type = PRODUCT_TYPES[offer.productType];
  return (
    <li className="grid gap-x-10 gap-y-3 border-b border-border py-6 md:grid-cols-[15rem_minmax(0,1fr)_auto] md:items-center">
      <p className="text-5xl leading-none font-extrabold tracking-tight">
        {formatEuros(offer.monthlyPayment)}
        <span className="mt-1 block text-base font-semibold tracking-normal">
          mesečno
        </span>
      </p>
      <div className="min-w-0">
        <h3 className="text-xl font-bold">
          {page.kind === "salon"
            ? `${offer.providerName}, ${type.toLowerCase()}`
            : type}
        </h3>
        <p className="mt-1">
          {offer.isVariable ? "Promenljiva" : "Fiksna"} kamata{" "}
          {formatPercent(offer.annualRatePct)}, EKS{" "}
          {formatPercent(offer.effectiveRatePct)}
        </p>
        <p className="text-subtle">
          Učešće {formatEuros(offer.downPayment)}, obrada{" "}
          {formatEuros(offer.processingFee)}. Ukupno platite{" "}
          {formatEuros(offer.totalPaid)}.
        </p>
      </div>
      {page.email && (
        <a
          href={toEmailHref(page.email, offer, terms)}
          aria-label={`Pitajte za ovu ponudu: ${offer.providerName}, ${type}`}
          className="flex min-h-12 items-center justify-center border-2 border-foreground px-5 font-bold hover:bg-foreground hover:text-background"
        >
          Pitajte za ovu ponudu
        </a>
      )}
    </li>
  );
}

/** Otplata i zakup su odvojeni, jer im rate nisu uporedive. */
export function OfferList({ page, offers, terms }: OfferListProps) {
  const groups = [
    { title: "Vozilo na kraju ostaje vama", isRental: false },
    { title: "Zakup, vozilo na kraju vraćate", isRental: true },
  ]
    .map((group) => ({
      ...group,
      items: offers.available.filter(
        ({ isRental }) => isRental === group.isRental,
      ),
    }))
    .filter(({ items }) => items.length > 0);

  return (
    <div className="space-y-12">
      {groups.length === 0 && (
        <p className="border-2 border-foreground p-6 text-lg">
          {offers.unavailable.length > 0
            ? "Nijedna ponuda ne važi za ove uslove. Ispod piše šta treba da promenite."
            : "Trenutno nema objavljenih ponuda."}
        </p>
      )}
      {groups.map(({ title, items }) => (
        <section key={title}>
          <h2 className="border-b-2 border-foreground pb-3 text-3xl font-extrabold tracking-tight">
            {title}
          </h2>
          <ul>
            {items.map((offer) => (
              <OfferRow
                key={offer.id}
                page={page}
                offer={offer}
                terms={terms}
              />
            ))}
          </ul>
        </section>
      ))}
      {offers.unavailable.length > 0 && (
        <section>
          <h2 className="text-xl font-bold">Ne važi za ove uslove</h2>
          <ul className="mt-2">
            {offers.unavailable.map((offer) => (
              <li key={offer.id} className="border-t border-border py-3">
                <strong>
                  {page.kind === "salon" && `${offer.providerName}, `}
                  {PRODUCT_TYPES[offer.productType]}{" "}
                  {formatPercent(offer.annualRatePct)}
                </strong>
                <span className="block text-subtle">{offer.reason}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
