import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRole, useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import { DebtNotice } from "@/features/eligible-products/components/DebtNotice";
import {
  clampTerms,
  TERM_LIMITS,
} from "@/features/eligible-products/financing-terms";
import { useOfferEstimate } from "@/features/eligible-products/hooks/useOfferEstimate";
import type { OfferTerms } from "@/features/eligible-products/types/product";
import { RiskQuiz } from "@/features/investments-profile/components/RiskQuiz";
import { RENEWAL_TEXT } from "@/features/investments-profile/renewal-text";
import { useRiskProfile } from "@/features/investments-profile/hooks/useRiskProfile";
import { AnimatedNumber } from "@/features/landing/components/AnimatedNumber";
import { RangeField } from "@/features/landing/components/RangeField";
import { formatMoney, formatMonths, formatPercent } from "@/lib/format";
import { useProductLimits } from "../hooks/useProductLimits";
import { useSimulation } from "../hooks/useSimulation";
import {
  SimulationTypeEnum,
  type CreateSimulationDto,
} from "../types/Simulation";
import styles from "./simulation-modal.module.css";

interface SimulationModalProps {
  onClose: () => void;
  assetId: string;
  financeId: string;
  portfolio: { id: string; name: string };
  /** Uslovi izabrani u kalkulatoru ili među ponudama. */
  initialTerms: Partial<OfferTerms>;
}

const KINDS = [
  {
    type: SimulationTypeEnum.FINANCED,
    name: "Kredit ili lizing",
    text: "Rate plaćate sami",
  },
  {
    type: SimulationTypeEnum.SELF_FUNDING,
    name: "Self-funding",
    text: "Rate plaća uloženi novac",
  },
];

/** Isto kao na serveru (`investment-account.ts`). */
const DEFAULT_TRANSACTION_FEE_PCT = 0.5;

const formatPayment = (value: number) => formatMoney(Math.round(value));

export function SimulationModal({
  onClose,
  assetId,
  financeId,
  portfolio,
  initialTerms,
}: SimulationModalProps) {
  const router = useRouter();
  const { runFinancedSimulation, runSelfFundingSimulation, loading, error } =
    useSimulation();
  const { data: limits } = useProductLimits(financeId);
  const { data: vehicle } = useVehicle(assetId);

  const [simulationType, setSimulationType] = useState(
    SimulationTypeEnum.FINANCED,
  );
  const [bufferMonths, setBufferMonths] = useState(2);
  const [transactionFeePct, setTransactionFeePct] = useState(
    DEFAULT_TRANSACTION_FEE_PCT,
  );
  const { user } = useAuth();
  const isCompany = user?.role === UserRole.BUSINESS;
  const [businessReturn, setBusinessReturn] = useState("");
  const [vehicleIncome, setVehicleIncome] = useState("");
  const [selectedTerms, setTerms] = useState<OfferTerms>({
    downPaymentPct: 20,
    tenureMonths: 60,
    ...initialTerms,
  });
  // Predlog se drži u granicama proizvoda i kada one stignu naknadno.
  const terms = clampTerms(selectedTerms, limits);
  const isSelfFunding = simulationType === SimulationTypeEnum.SELF_FUNDING;

  const { offer, isUpdating } = useOfferEstimate(assetId, financeId, terms);
  const suitability = offer?.suitability;
  // Server spušta učešće kada je veće od cene celog zakupa.
  const isDownPaymentTooHigh =
    !!suitability &&
    !isUpdating &&
    suitability.assumedDownPaymentPct < terms.downPaymentPct;
  const payment = suitability?.estimatedMonthlyPayment;
  const downPayment =
    vehicle && (Number(vehicle.total_price) * terms.downPaymentPct) / 100;

  const reserve =
    isSelfFunding && payment !== undefined
      ? payment * Math.min(bufferMonths, terms.tenureMonths)
      : 0;
  // Bez rate ne znamo rezervu, pa ni iznos koji se ulaže.
  const invested =
    vehicle &&
    downPayment !== undefined &&
    (!isSelfFunding || payment !== undefined)
      ? Number(vehicle.total_price) - downPayment - reserve
      : undefined;

  const { data: riskProfile } = useRiskProfile();
  const renewalReason = riskProfile?.renewalReason;
  const horizonMonths = riskProfile?.horizonMonths ?? null;
  const [isQuizOpen, setIsQuizOpen] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    // Pre prvog self-fundinga, i kada odgovori zastare, pitamo za rizik.
    if (isSelfFunding && (riskProfile === null || renewalReason))
      setIsQuizOpen(true);
    else void runSimulation();
  };

  const runSimulation = async () => {
    setIsQuizOpen(false);
    const dto: CreateSimulationDto = {
      assetId,
      financialProductId: financeId,
      portfolioId: portfolio.id,
      simulationType,
      bufferMonths,
      transactionFeePct,
      downPaymentPercentage: terms.downPaymentPct,
      loanTermMonths: terms.tenureMonths,
      ...(isSelfFunding && { includeRiskAnalysis: true }),
      ...(isCompany &&
        businessReturn !== "" && { businessReturnPct: Number(businessReturn) }),
      ...(isCompany &&
        vehicleIncome !== "" && {
          vehicleMonthlyIncome: Number(vehicleIncome),
        }),
    };
    const result = await (isSelfFunding
      ? runSelfFundingSimulation(dto)
      : runFinancedSimulation(dto));

    if (result) {
      sessionStorage.setItem("simulationFormData", JSON.stringify(dto));
      sessionStorage.setItem("simulationResult", JSON.stringify(result));
      onClose();
      router.push("/simulations/results");
    }
  };

  if (isQuizOpen) {
    return (
      <Modal
        title={riskProfile ? "Odgovorite ponovo" : "Pre prvog self-fundinga"}
        onClose={onClose}
      >
        <p className="mb-6 text-lg text-subtle">
          {renewalReason
            ? RENEWAL_TEXT[renewalReason]
            : "Rate će plaćati uloženi novac, čija se vrednost menja. Pet pitanja nam kaže koliko rizika vam odgovara."}
        </p>
        <RiskQuiz onDone={() => void runSimulation()} />
        <button
          type="button"
          onClick={() => void runSimulation()}
          className="mt-5 min-h-11 cursor-pointer font-semibold underline underline-offset-4"
        >
          Preskočite pitanja
        </button>
      </Modal>
    );
  }

  return (
    <Modal title="Nova simulacija" onClose={onClose}>
      <form onSubmit={handleSubmit} className={`space-y-6 ${styles.form}`}>
        <p className="text-lg text-subtle">
          {vehicle?.name ?? "Vozilo"}, portfolio {portfolio.name}
        </p>

        <fieldset className={styles.kinds}>
          <legend className="sr-only">Vrsta simulacije</legend>
          {KINDS.map(({ type, name, text }) => (
            <label key={type} className={styles.kind}>
              <input
                type="radio"
                name="simulationKind"
                className="sr-only"
                checked={simulationType === type}
                onChange={() => setSimulationType(type)}
              />
              <strong>{name}</strong>
              <span>{text}</span>
            </label>
          ))}
        </fieldset>

        <div className="space-y-3">
          <RangeField
            label="Učešće"
            value={terms.downPaymentPct}
            display={`${formatPercent(terms.downPaymentPct)}${downPayment === undefined ? "" : `, ${formatPayment(downPayment)}`}`}
            min={Math.ceil(limits?.minDownPaymentPct ?? 0)}
            max={TERM_LIMITS.downPaymentPct.max}
            step={1}
            onChange={(downPaymentPct) =>
              setTerms({ ...terms, downPaymentPct })
            }
          />
          {invested !== undefined && invested > 0 && !isDownPaymentTooHigh && (
            <p className="text-subtle">
              Ostaje vam za ulaganje{" "}
              <strong className="text-foreground">
                {formatPayment(invested)}
              </strong>
              {isSelfFunding && ", bez rezerve"}.
            </p>
          )}
          <RangeField
            label="Rok otplate"
            value={terms.tenureMonths}
            display={formatMonths(terms.tenureMonths)}
            min={TERM_LIMITS.tenureMonths.min}
            max={limits?.maxTenureMonths ?? TERM_LIMITS.tenureMonths.max}
            step={1}
            onChange={(tenureMonths) => setTerms({ ...terms, tenureMonths })}
          />
          {horizonMonths !== null && terms.tenureMonths > horizonMonths && (
            <p className="border-2 border-warning p-4">
              U upitniku ste odgovorili da vam novac može zatrebati u roku od{" "}
              {formatMonths(horizonMonths)}. Plan traje duže, pa birajte kraći
              rok ili računajte samo na novac koji vam neće trebati.
            </p>
          )}
          {isSelfFunding && (
            <div>
              <RangeField
                label="Rezerva"
                value={bufferMonths}
                display={`${formatMonths(bufferMonths)}${payment ? `, ${formatPayment(payment * bufferMonths)}` : ""}`}
                min={1}
                max={12}
                step={1}
                onChange={setBufferMonths}
              />
              <p className="text-subtle">
                Novac za toliko rata stoji sa strane i ne ulaže se.
              </p>
            </div>
          )}
          <div>
            <RangeField
              label="Provizija na ulaganja"
              value={transactionFeePct}
              display={formatPercent(transactionFeePct)}
              min={0}
              max={3}
              step={0.1}
              onChange={setTransactionFeePct}
            />
            <p className="text-subtle">
              Plaćate je brokeru pri kupovini i pri prodaji.
            </p>
          </div>
        </div>

        {isCompany && (
          <fieldset className="grid gap-5 border-t-2 border-foreground pt-5 sm:grid-cols-2">
            <legend className="sr-only">Podaci o poslu</legend>
            <Input
              label="Koliko posao donosi godišnje (%)"
              hint="Nije obavezno. Zarada pre poreza na novac uložen u robu ili opremu."
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              step="any"
              value={businessReturn}
              onChange={(event) => setBusinessReturn(event.target.value)}
            />
            <Input
              label="Koliko vozilo mesečno zaradi (€)"
              hint="Nije obavezno. Za taksi, dostavu ili iznajmljivanje, posle goriva i plate vozača."
              type="number"
              inputMode="decimal"
              min={0}
              max={100000}
              step="any"
              value={vehicleIncome}
              onChange={(event) => setVehicleIncome(event.target.value)}
            />
          </fieldset>
        )}

        {isDownPaymentTooHigh && (
          <p className="border-2 border-warning p-4 font-semibold">
            Ovo učešće je veće od cene celog zakupa. Smanjite ga ili izaberite
            duži rok.
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="border-2 border-danger p-4 font-semibold text-danger"
          >
            {error}
          </p>
        )}

        {suitability && !isUpdating && !isDownPaymentTooHigh && (
          <DebtNotice suitability={suitability} onApply={setTerms} />
        )}

        <div className="flex flex-wrap items-end justify-between gap-5 border-t-2 border-foreground pt-5">
          {payment !== undefined && !isDownPaymentTooHigh && (
            <div>
              <p className={styles.payment} data-updating={isUpdating}>
                <AnimatedNumber value={payment} format={formatPayment} />
              </p>
              <p className="mt-1 font-semibold">mesečna rata</p>
            </div>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full sm:ml-auto sm:w-auto"
            disabled={isDownPaymentTooHigh}
            isLoading={loading}
          >
            {loading ? "Računamo..." : "Pokrenite simulaciju"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
