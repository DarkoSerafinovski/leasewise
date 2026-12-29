import { formatMonths } from 'src/common/text/months';
import { describeDebtFixes } from 'src/common/finance/debt-fixes';
import { toDscr } from 'src/common/finance/suitability';
import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Simulation } from '../../../../common/entities/simulation.entity';
import { AssetType } from 'src/common/entities/asset.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import type {
  FinancingComparison,
  FinancingWay,
} from 'src/common/finance/financing-comparison';
import type {
  PlanVariant,
  Recommendations,
} from 'src/common/finance/recommendations';
import type { InstallmentBurden } from 'src/common/finance/installment-burden';
import type { BusinessCase } from 'src/common/finance/business-case';
import type { CashPrice } from 'src/common/finance/cash-price';
import type { RentalLimit } from 'src/common/finance/rental-limit';
import type { CrisisTest } from 'src/common/finance/crisis-test';
import type { EarlyRepayment } from 'src/common/finance/early-repayment';
import {
  buildVehicleDebt,
  type VehicleDebt,
} from 'src/common/finance/vehicle-debt';
import type { WealthTimelinePoint } from 'src/common/finance/wealth-timeline';
import { loadMonthlyDetails } from '../investment-summary';
import {
  PDF_CHART_COLORS,
  PdfLayoutService,
  type PdfRow,
} from 'src/common/pdf/pdf-layout.service';

const scenarioLabels: Record<string, string> = {
  cash: 'Kupovina za keš',
  financed: 'Finansiranje',
  self_funding: 'Self-funding',
};

const suitabilityLabels: Record<string, string> = {
  ok: 'U skladu sa profilom i kreditnom sposobnošću',
  warning: 'Uz upozorenja',
  not_recommended: 'Ne preporučuje se',
  unknown: 'Nema dovoljno podataka',
};

const eur = (n: number | null | undefined) =>
  n === null || n === undefined ? 'N/A' : `${n} EUR`;

const productTypeLabels: Record<string, string> = {
  OPERATING_LEASE: 'Operativni lizing',
  FINANCIAL_LEASE: 'Finansijski lizing',
  CASH_LOAN: 'Keš kredit',
  MORTGAGE: 'Stambeni kredit (Hipoteka)',
};

/** Redovi „keš / finansiranje“: šta svaki kupac ima na kraju. */
function buildEndStateRows(
  timeline: WealthTimelinePoint[],
  isRental: boolean,
): PdfRow[] {
  const rounded = (n: number) => Math.round(n).toLocaleString('sr-RS');
  const pair = (cash: number, financed: number) =>
    `${rounded(cash)} / ${rounded(financed)} EUR`;
  const end = timeline[timeline.length - 1];
  const vehicle = end.vehicleValue ?? 0;
  const financedVehicle = isRental ? 0 : vehicle;
  return [
    ['Vrednost vozila: keš / finansiranje', pair(vehicle, financedVehicle)],
    ['Novac: keš / finansiranje', pair(end.cashBuyerMoney, end.financedMoney)],
    [
      'Ukupno: keš / finansiranje',
      pair(vehicle + end.cashBuyerMoney, financedVehicle + end.financedMoney),
    ],
    [
      'Finansiranje prema kešu, posle troška obrade',
      `${rounded(financedVehicle + end.financedMoney - vehicle - end.cashBuyerMoney)} EUR`,
    ],
  ];
}

/** Od kada prodaja vozila pokriva dug. */
function buildVehicleDebtRows(debt: VehicleDebt, lastMonth: number): PdfRow[] {
  const from = (month: number) =>
    month === 0
      ? 'Od početka'
      : month >= lastMonth
        ? 'Tek na kraju roka'
        : `Od ${month}. meseca`;
  const { largestGap } = debt;
  return [
    ['Prodaja vozila pokriva dug', from(debt.coveredFromMonth)],
    [
      `Uz ${debt.saleDiscountPct}% nižu cenu od procene`,
      from(debt.cautiousCoveredFromMonth),
    ],
    [
      'Najveći manjak',
      largestGap
        ? `${Math.round(largestGap.amount).toLocaleString('sr-RS')} EUR (${largestGap.month === 0 ? 'na početku' : `${largestGap.month}. mesec`})`
        : 'Nema ga',
    ],
  ];
}

const wayLabels: Record<FinancingWay, string> = {
  cash: 'Kupovina za keš',
  loan: 'Kredit',
  financial_lease: 'Finansijski lizing',
  operating_lease: 'Operativni lizing',
};

function buildComparisonRows({
  ways,
  unavailable,
}: FinancingComparison): PdfRow[] {
  const rounded = (n: number) => Math.round(n).toLocaleString('sr-RS');
  return [
    ...ways.map((item): PdfRow => {
      const provider = item.providerName ? `, ${item.providerName}` : '';
      const chosen = item.isChosen ? ' (vaš izbor)' : '';
      const payment =
        item.way === 'cash' ? '' : `, rata ${rounded(item.monthlyPayment)} EUR`;
      return [
        `${wayLabels[item.way]}${provider}${chosen}`,
        `${rounded(item.totalAtEnd)} EUR${payment}`,
      ];
    }),
    ...unavailable.map(({ way, reason }): PdfRow => [wayLabels[way], reason]),
  ];
}

const percent = (n: number) =>
  `${n.toLocaleString('sr-RS', { maximumFractionDigits: 2 })}%`;

const CRISIS_STATUS = {
  ok: 'izdržava',
  caution: 'uz napor',
  bad: 'ne izdržava',
} as const;

function buildCrisisRows(test: CrisisTest): PdfRow[] {
  return test.scenarios.flatMap((s): PdfRow[] => {
    const difference = Math.round(s.advantageVsCash);
    return [
      [
        s.label,
        `${s.dropPct === 0 ? 'bez pada' : `pad ${s.dropPct}%`}, plan ${CRISIS_STATUS[s.status]}`,
      ],
      [
        '   Rate i obaveze bez ijednog prihoda',
        s.coversAll ? 'plaćene do kraja roka' : formatMonths(s.monthsCovered),
      ],
      [
        '   Na kraju, prema kešu',
        difference === 0
          ? 'isto'
          : `${Math.abs(difference)} EUR ${difference > 0 ? 'više' : 'manje'}`,
      ],
    ];
  });
}

function buildEarlyRepaymentRows({
  points,
  exampleMonth,
  advantageVsInvesting,
  refinancing,
}: EarlyRepayment): PdfRow[] {
  const euros = (n: number) => `${Math.round(n).toLocaleString('sr-RS')} EUR`;
  const point = points[exampleMonth];
  const { breakEvenRatePct, variants } = refinancing;
  return [
    ['Dug se vraća posle', formatMonths(exampleMonth)],
    ['Iznos za uplatu', euros(point.payNow)],
    ['Kamata koja se ne plaća', euros(point.interestLeft)],
    ['Naknada', euros(point.fee)],
    ['Vraćeni deo obrade', euros(point.feeRefund)],
    ['Ušteda', euros(point.saving)],
    ['U odnosu na ulaganje istog novca', euros(advantageVsInvesting)],
    [
      'Refinansiranje se isplati uz kamatu do',
      breakEvenRatePct === null ? 'Ne isplati se' : percent(breakEvenRatePct),
    ],
    ...(breakEvenRatePct === null ? [] : variants).map(
      (item): PdfRow => [
        `Nova kamata ${percent(item.annualRatePct)}`,
        `rata ${euros(item.monthlyPayment)}, ušteda ${euros(item.saving)}`,
      ],
    ),
  ];
}

const wholeEuros = (n: number) =>
  `${Math.round(n).toLocaleString('sr-RS')} EUR`;

function buildCashPriceRows(price: CashPrice): PdfRow[] {
  return [
    ['Poredi se sa', wayLabels[price.way]],
    ['Uz keš odmah odlazi više za', wholeEuros(price.freedMoney)],
    ['Kamata i obrada', wholeEuros(price.financingCost)],
    ...price.outcomes.map(
      ({ annualReturnPct, advantageVsCash }): PdfRow => [
        `Ulaganje donosi ${percent(annualReturnPct)} godišnje`,
        advantageVsCash > 0
          ? `keš košta ${wholeEuros(advantageVsCash)}`
          : `keš štedi ${wholeEuros(-advantageVsCash)}`,
      ],
    ),
    [
      'Keš je bolji dok ulaganje donosi manje od',
      price.breakEvenReturnPct === null
        ? 'uvek je bolji'
        : percent(price.breakEvenReturnPct),
    ],
  ];
}

function buildOwnBusinessRows({
  ownBusiness: { freedMoney, breakEvenReturnPct, outcomes, own },
}: BusinessCase): PdfRow[] {
  const outcome = (label: string, value: number): PdfRow => [
    label,
    value >= 0
      ? `${wholeEuros(value)} bolje od keša`
      : `${wholeEuros(-value)} lošije od keša`,
  ];
  return [
    ['Novac koji ostaje firmi', wholeEuros(freedMoney)],
    [
      'Finansiranje je bolje kada posao donosi',
      breakEvenReturnPct === null
        ? 'Keš je uvek bolji'
        : `preko ${percent(breakEvenReturnPct)} godišnje`,
    ],
    ...(own
      ? [
          outcome(
            `Vaš posao, ${percent(own.annualReturnPct)}`,
            own.advantageVsCash,
          ),
          outcome('Upola manja zarada', own.cautiousAdvantageVsCash),
        ]
      : []),
    ...outcomes.map(({ annualReturnPct, advantageVsCash }) =>
      outcome(`Posao donosi ${percent(annualReturnPct)}`, advantageVsCash),
    ),
  ];
}

function buildVehicleEarningsRows({
  vehicleEarnings: { requiredMonthlyIncome, breakEvenMonthlyIncome, own },
}: BusinessCase): PdfRow[] {
  const difference = (value: number) =>
    value >= 0
      ? `ostaje ${wholeEuros(value)}`
      : `doplata ${wholeEuros(-value)}`;
  const rows: PdfRow[] = [
    [
      'Za ratu, servise i osiguranje potrebno mesečno',
      wholeEuros(requiredMonthlyIncome),
    ],
  ];
  if (breakEvenMonthlyIncome !== null) {
    rows.push([
      'Da na kraju nema gubitka, mesečno',
      wholeEuros(breakEvenMonthlyIncome),
    ]);
  }
  if (own) {
    rows.push(
      ['Mesečna zarada vozila', wholeEuros(own.monthlyIncome)],
      ['Pokriven deo rate', percent(Math.round(own.coveragePct))],
      ['Mesečno', difference(own.monthlyDifference)],
      ['Mesečno, uz 20% manju zaradu', difference(own.slowMonthlyDifference)],
      [
        'Učešće i obrada su vraćeni',
        own.paybackMonth === null
          ? 'Ne do kraja roka'
          : `${own.paybackMonth}. mesec`,
      ],
    );
    if (own.totalResult !== null) {
      rows.push(['Rezultat za ceo rok', wholeEuros(own.totalResult)]);
    }
  }
  return rows;
}

function buildRentalLimitRows(limit: RentalLimit): PdfRow[] {
  const euros = (n: number) => `${Math.round(n).toLocaleString('sr-RS')} EUR`;
  const upTo = (rent: number | null) =>
    rent === null ? 'Kupovina je uvek bolja' : `do ${euros(rent)} mesečno`;
  return [
    ['Zakup je bolji od svake kupovine', upTo(limit.maxRent)],
    ...(limit.maxRent !== null && limit.servicesPerMonth > 0
      ? [
          [
            'Isto, ako su u ceni servisi i osiguranje',
            upTo(limit.maxRent + limit.servicesPerMonth),
          ] as const,
        ]
      : []),
    ...(limit.downPaymentPct > 0
      ? [
          [
            'Isto, ako se za zakup ne daje učešće',
            upTo(limit.maxRentWithoutDownPayment),
          ] as const,
        ]
      : []),
    ['Isto, uz upola manji prinos', upTo(limit.cautiousMaxRent)],
    ...limit.byWay.map(
      ({ way, maxRent }): PdfRow => [
        `U odnosu na: ${wayLabels[way].toLowerCase()}`,
        upTo(maxRent),
      ],
    ),
    [
      'Najpovoljnija ponuda za zakup',
      limit.offerRent === null ? 'Nema ponude' : euros(limit.offerRent),
    ],
  ];
}

function buildBurdenRows({
  monthlyPayment,
  monthlyIncome,
  scenarios,
  rateRise,
}: InstallmentBurden): PdfRow[] {
  const share = (n: number) => percent(Math.round(n * 10) / 10);
  return [
    ['Rata / mesečna primanja', `${monthlyPayment} / ${monthlyIncome} EUR`],
    ...scenarios.map(
      ({ growthPct, yearlySharePct }): PdfRow => [
        growthPct === 0
          ? 'Plata se ne menja: prva / poslednja godina'
          : `Plata raste ${percent(growthPct)} godišnje: prva / poslednja godina`,
        `${share(yearlySharePct[0])} / ${share(yearlySharePct[yearlySharePct.length - 1])}`,
      ],
    ),
    ...(rateRise
      ? [
          [
            `Ako kamata poraste za ${rateRise.ratePp} p.p.`,
            `rata ${rateRise.monthlyPayment} EUR, ${share(rateRise.sharePct)} plate`,
          ] as const,
        ]
      : []),
  ];
}

function buildRecommendationRows({
  requiredReturn,
  downPayments,
  terms,
  remedies,
}: Recommendations): PdfRow[] {
  const euros = (n: number) => `${Math.round(n).toLocaleString('sr-RS')} EUR`;
  const describe = (item: PlanVariant) =>
    [
      `rata ${euros(item.monthlyPayment)}`,
      `${euros(item.advantageVsCash)} / ${euros(item.cautiousAdvantageVsCash)}`,
      ...(item.successProbabilityPct === null
        ? []
        : [`uspeh ${percent(Math.round(item.successProbabilityPct))}`]),
    ].join(', ');
  const chosen = (item: PlanVariant) => (item.isChosen ? ' (vaš izbor)' : '');
  const required = (pct: number | null) =>
    pct === null ? 'nije dostižan' : `${percent(pct)} godišnje`;

  const rows: PdfRow[] = [
    ['Prinos da bude kao keš', required(requiredReturn.beatCashPct)],
  ];
  // Bez verovatnoće nema self-fundinga, pa ni rata koje plaća portfolio.
  if (downPayments.some((item) => item.successProbabilityPct !== null)) {
    rows.push([
      'Prinos da portfolio plati sve rate',
      required(requiredReturn.payInstallmentsPct),
    ]);
  }
  downPayments.forEach((item) =>
    rows.push([
      `Učešće ${percent(item.downPaymentPct)}${chosen(item)}`,
      describe(item),
    ]),
  );
  terms.variants.forEach((item) =>
    rows.push([
      `Rok ${formatMonths(item.months)}${chosen(item)}`,
      describe(item),
    ]),
  );
  if (remedies) {
    const goal = `Za uspeh od ${remedies.targetSuccessPct}%`;
    if (remedies.extraCapital !== null) {
      rows.push([`${goal}: uložiti još`, euros(remedies.extraCapital)]);
    }
    if (remedies.monthlyContribution !== null) {
      rows.push([
        `${goal}: ili dodavati mesečno`,
        euros(remedies.monthlyContribution),
      ]);
    }
    if (remedies.maxAnnualRatePct !== null) {
      rows.push([
        `${goal}: ili kamata najviše`,
        percent(remedies.maxAnnualRatePct),
      ]);
    }
  }
  return rows;
}

@Injectable()
export class ExportSimulationPdfHandler {
  constructor(
    @InjectRepository(Simulation)
    private readonly simulationRepo: Repository<Simulation>,
    private readonly pdf: PdfLayoutService,
  ) {}

  async execute(
    simulationId: string,
    userId: string,
    customFilename?: string,
  ): Promise<{ doc: PDFKit.PDFDocument; filename: string }> {
    const simulation = await this.simulationRepo.findOne({
      where: { id: simulationId },
      relations: [
        'asset',
        'product',
        'portfolio',
        'result',
        'selfFundingProgram',
      ],
    });

    if (!simulation) {
      throw new EntityNotFoundException('Simulacija', simulationId);
    }

    if (simulation.user_id !== userId) {
      throw new ForbiddenException('Nemate pristup ovoj simulaciji.');
    }

    const fileName = customFilename
      ? `${customFilename}.pdf`
      : `Simulacija_${simulation.asset?.name || 'Investicija'}_${simulationId.slice(0, 8)}.pdf`;

    const doc = this.pdf.createDocument();
    this.pdf.drawHeader(doc, 'Finansijski izveštaj simulacije');
    this.pdf.drawMeta(
      doc,
      `DATUM KREIRANJA: ${new Date(simulation.createdAt).toLocaleString('sr-RS')}`,
    );

    // Sekcije koje simulacija nema se preskaču, pa se brojevi dodeljuju redom.
    let section = 0;
    const drawTitle = (title: string, contentHeight?: number) =>
      this.pdf.drawSectionTitle(doc, `${++section}. ${title}`, contentHeight);

    // --- OSNOVNI PODACI O INVESTICIJI ---
    const rawType = simulation.product?.product_type;
    const displayType =
      (rawType && productTypeLabels[rawType]) || rawType || 'N/A';

    drawTitle('OSNOVNI PODACI O INVESTICIJI');
    this.pdf.drawRows(doc, [
      ['Tip simulacije', simulation.simulationType.toUpperCase()],
      ['Naziv imovine / sredstva', simulation.asset?.name || 'N/A'],
      [
        'Tip imovine',
        simulation.asset?.asset_type === AssetType.VEHICLE
          ? 'Vozilo'
          : 'Nekretnina',
      ],
      [
        'Osnovna cena imovine',
        `${simulation.asset?.base_price || '0'} ${simulation.asset?.currency || 'EUR'}`,
      ],
      ['Finansijski proizvod', displayType],
      ['Izabrani portfolio', simulation.portfolio?.name || 'N/A'],
      ['Procenat učešća', `${simulation.down_payment_pct}%`],
      ['Rok otplate', formatMonths(simulation.loanTermMonths)],
    ]);

    // --- FINANSIJSKI REZULTATI ---
    if (simulation.result) {
      const res = simulation.result;
      const isRental = res.tco?.vehicleReturned === true;
      const lender = isRental ? 'lizing kući' : 'banci';
      const rows: PdfRow[] = [
        ['Mesečna rata', `${res.monthlyPayment} EUR`],
        ['Ukupno učešće', `${res.totalDownPayment} EUR`],
        ['Ukupno uplaćeno ratama', `${res.totalInstallmentsPaid} EUR`],
        [`Ukupna kamata ${lender}`, `${res.totalInterest} EUR`],
        [
          `Ukupno plaćeno ${lender} (učešće + rate)`,
          `${res.totalPaidToBank} EUR`,
        ],
        ['Ukupan izdatak iz džepa', `${res.totalOutOfPocket} EUR`],
        ['Pokriveno iz investicija', `${res.totalFromInvestments} EUR`],
        ['Početno uloženo u portfolio', `${res.initialPortfolioValue} EUR`],
        ...(res.investmentCosts
          ? ([
              [
                'Zarada pre poreza i provizije',
                eur(res.investmentCosts.grossProfit),
              ],
              [
                `Porez na zaradu (${res.investmentCosts.taxPct}%)`,
                eur(res.investmentCosts.tax),
              ],
              [
                `Provizija (${res.investmentCosts.transactionFeePct}%)`,
                eur(res.investmentCosts.fees),
              ],
              [
                'Zarada posle poreza i provizije',
                eur(res.investmentCosts.netProfit),
              ],
              [
                'Portfolio na kraju, posle prodaje',
                `${res.finalPortfolioValue} EUR`,
              ],
            ] satisfies PdfRow[])
          : ([
              ['Konačna vrednost portfolija', `${res.finalPortfolioValue} EUR`],
              [
                'Profit portfolija (bez poreza i provizije)',
                `${res.portfolioProfit} EUR`,
              ],
            ] satisfies PdfRow[])),
        ['Neto finansijska korist', `${res.netBenefit} EUR`],
      ];
      if (isRental) {
        rows.push(['Vozilo na kraju zakupa', 'Vraća se lizing kući']);
      }
      drawTitle('FINANSIJSKI REZULTATI I ANALIZA');
      this.pdf.drawRows(doc, rows);
    }

    // --- KOLIKO IMATE NA KRAJU (samo simulacije sa stanjem po mesecima) ---
    const monthly = simulation.result
      ? await loadMonthlyDetails(
          this.simulationRepo.manager,
          simulation.result.id,
        )
      : null;
    const timeline = monthly?.investmentTimeline;
    if (timeline?.length && typeof timeline[0].vehicleValue === 'number') {
      const isRental = simulation.result?.tco?.vehicleReturned === true;
      drawTitle('KOLIKO IMATE NA KRAJU');
      this.pdf.drawRows(doc, buildEndStateRows(timeline, isRental));
      this.pdf.drawLineChart(doc, {
        caption:
          'Vozilo i novac zajedno, umanjeni za preostali dug, od početka do kraja roka (EUR)',
        series: [
          {
            label: 'Kupovina za keš',
            color: PDF_CHART_COLORS.reference,
            values: timeline.map(
              (p) => (p.vehicleValue ?? 0) + p.cashBuyerMoney,
            ),
          },
          {
            label: scenarioLabels[simulation.simulationType] ?? 'Finansiranje',
            color: PDF_CHART_COLORS.main,
            values: timeline.map(
              (p) =>
                (isRental ? 0 : (p.vehicleValue ?? 0)) +
                p.financedMoney -
                p.remainingDebt,
            ),
          },
        ],
        startLabel: 'Početak',
        endLabel: formatMonths(timeline.length - 1),
      });

      const debt = buildVehicleDebt(timeline, isRental);
      if (debt) {
        // Tri reda i grafikon ostaju na istoj strani.
        drawTitle('AKO PRODATE VOZILO RANIJE', 210);
        this.pdf.drawRows(doc, buildVehicleDebtRows(debt, timeline.length - 1));
        this.pdf.drawLineChart(doc, {
          caption: 'Procenjena vrednost vozila i preostali dug (EUR)',
          series: [
            {
              label: 'Vozilo',
              color: PDF_CHART_COLORS.main,
              values: timeline.map((p) => p.vehicleValue ?? 0),
            },
            {
              label: 'Preostali dug',
              color: PDF_CHART_COLORS.reference,
              values: timeline.map((p) => p.remainingDebt),
            },
          ],
          startLabel: 'Početak',
          endLabel: formatMonths(timeline.length - 1),
        });
        this.pdf.drawNote(
          doc,
          '• Bez naknade za prevremenu otplatu. Prodaju prvo dogovorite sa lizing kućom ili bankom.',
        );
        doc.moveDown(0.6);
      }
    }

    const earlyRepayment = monthly?.earlyRepayment;
    if (earlyRepayment) {
      drawTitle('AKO VRATITE DUG PRE ROKA');
      this.pdf.drawRows(doc, buildEarlyRepaymentRows(earlyRepayment));
      this.pdf.drawNote(
        doc,
        earlyRepayment.isCompany
          ? '• Naknadu za firme određuje ugovor. Računato je 3% preostalog duga, a najviše preostala kamata.'
          : '• Naknada je najveća koju zakon dozvoljava i može da bude manja.',
      );
      doc.moveDown(0.6);
    }

    const comparison = simulation.result?.comparison;
    if (comparison) {
      drawTitle('SVI NAČINI UPOREDO');
      this.pdf.drawRows(doc, buildComparisonRows(comparison));
      this.pdf.drawNote(
        doc,
        '• Isto vozilo, učešće i rok. Iznos je ono što imate na kraju: vozilo (osim kod zakupa) i novac.',
      );
      doc.moveDown(0.6);
    }

    const cashPrice = comparison?.cashPrice;
    if (cashPrice) {
      drawTitle('KOLIKO KOŠTA SIGURNOST KEŠA');
      this.pdf.drawRows(doc, buildCashPriceRows(cashPrice));
      this.pdf.drawNote(
        doc,
        '• Kamata je siguran trošak, a zarada na ulaganju nije sigurna.',
      );
      doc.moveDown(0.6);
    }

    const rentalLimit = comparison?.rentalLimit;
    if (rentalLimit) {
      drawTitle('DO KOJE ZAKUPNINE SE ZAKUP ISPLATI');
      this.pdf.drawRows(doc, buildRentalLimitRows(rentalLimit));
      this.pdf.drawNote(
        doc,
        '• Isto vozilo, učešće, rok i portfolio. Na kraju zakupa vozilo se vraća, a kod kupovine ostaje.',
      );
      doc.moveDown(0.6);
    }

    const businessCase = simulation.result?.businessCase;
    if (businessCase) {
      drawTitle('AKO NOVAC ULOŽITE U SVOJ POSAO');
      this.pdf.drawRows(doc, buildOwnBusinessRows(businessCase));
      this.pdf.drawNote(
        doc,
        '• Zarada posla je pre poreza na dobit, a porez je uračunat u ishod. Za paušalce ovo nije tačno.',
      );
      doc.moveDown(0.6);
      drawTitle('AKO VOZILO ZARAĐUJE');
      this.pdf.drawRows(doc, buildVehicleEarningsRows(businessCase));
      this.pdf.drawNote(
        doc,
        '• Zarada je posle goriva i plate vozača, a pre poreza. Vozilo koje radi brže gubi na vrednosti i češće ide na servis.',
      );
      doc.moveDown(0.6);
    }

    const recommendations = simulation.result?.recommendations;
    if (recommendations) {
      drawTitle('PREPORUKE');
      this.pdf.drawRows(doc, buildRecommendationRows(recommendations));
      this.pdf.drawNote(
        doc,
        `• Prvi iznos je razlika prema kešu uz očekivani prinos od ${percent(recommendations.expectedReturnPct)}, a drugi uz upola manji.`,
      );
      const { comparedAtMonth } = recommendations.terms;
      if (comparedAtMonth !== null) {
        this.pdf.drawNote(
          doc,
          `• Rokovi su upoređeni istog dana, posle ${formatMonths(comparedAtMonth)}, pa se iznos za vaš izbor razlikuje od onog kod učešća.`,
        );
      }
      doc.moveDown(0.6);
    }

    // --- SELF-FUNDING PROGRAM DETALJI ---
    if (simulation.selfFundingProgram) {
      const sf = simulation.selfFundingProgram;
      drawTitle('SELF-FUNDING PROGRAM - DETALJI');
      this.pdf.drawRows(doc, [
        ['Korišćeni mesečni bafer', formatMonths(sf.bufferMonths)],
        ['Vrednost početnog bafera', `${sf.bufferValue} EUR`],
        [
          'Potpuno samoodrživ (Self-Sustained)',
          sf.isFullySelfSustained ? 'DA' : 'NE',
        ],
        [
          'Mesec pražnjenja portfolija',
          sf.depletedMonth ? `${sf.depletedMonth}. mesec` : 'Nije se ispraznio',
        ],
      ]);
    }

    // --- KORAK 2A: TCO, POREZI, PODOBNOST (samo za simulacije koje ih imaju) ---
    const tco = simulation.result?.tco;
    if (tco) {
      const rows: PdfRow[] = [
        ['Period poređenja', formatMonths(tco.horizonMonths)],
        ['Mesečni trošak držanja', eur(tco.monthlyHoldingCost)],
        ['Ukupni troškovi držanja', eur(tco.totalOperatingCosts)],
        ['Rezidualna vrednost na kraju perioda', eur(tco.residualValue)],
        ['Gubitak vrednosti (amortizacija)', eur(tco.depreciation)],
        ['Trošak obrade kredita', eur(tco.processingFee)],
      ];
      for (const [key, sc] of Object.entries(tco.scenarios)) {
        if (!sc) continue;
        const label = scenarioLabels[key] ?? key;
        rows.push([`TCO: ${label}`, eur(sc.totalCostOfOwnership)]);
        rows.push([`Ekonomski trošak: ${label}`, eur(sc.economicCost)]);
      }
      rows.push([
        'Najpovoljniji scenario',
        scenarioLabels[tco.cheapestScenario] ?? tco.cheapestScenario,
      ]);
      drawTitle('UKUPNI TROŠAK VLASNIŠTVA (TCO)');
      this.pdf.drawRows(doc, rows);
    }

    const tax = simulation.result?.taxShield;
    if (tax) {
      drawTitle('PORESKA UŠTEDA (PRAVNO LICE)');
      this.pdf.drawRows(
        doc,
        tax.applicable
          ? [
              ['U sistemu PDV-a', tax.isVatPayer ? 'DA' : 'NE'],
              ...(tax.vehicleValueIncluded
                ? ([
                    ['Ušteda poreza pri kupovini za keš', eur(tax.cash?.total)],
                    ['Ušteda poreza uz finansiranje', eur(tax.financed?.total)],
                  ] satisfies PdfRow[])
                : []),
              ['Razlika u odnosu na keš', eur(tax.savingsVsCash)],
              ['Kamata i obrada pre poreza', eur(tax.financingCost)],
              ['Kamata i obrada posle poreza', eur(tax.financingCostAfterTax)],
              [
                'Godišnja kamata pre / posle poreza',
                `${tax.annualRatePct}% / ${tax.afterTaxRatePct}%`,
              ],
            ]
          : [['Poreska ušteda', tax.reason ?? 'Nije primenljiva']],
      );
    }

    const suitability = simulation.result?.suitability;
    if (suitability) {
      drawTitle('PODOBNOST I PROFIL RIZIKA');
      this.pdf.drawRows(doc, [
        ['Ocena', suitabilityLabels[suitability.status] ?? suitability.status],
        [
          suitability.credit.minDscr
            ? 'Pokrivenost rata (DSCR) / potrebno'
            : 'Procenjeni DTI / limit',
          suitability.credit.projectedDtiPct === null
            ? 'N/A'
            : suitability.credit.minDscr
              ? `${suitability.credit.dscr?.toFixed(2)} / ${suitability.credit.minDscr.toFixed(2)}`
              : `${suitability.credit.projectedDtiPct.toFixed(2)}% / ${suitability.credit.maxDtiAllowedPct.toFixed(2)}%`,
        ],
        [
          'Profil rizika',
          suitability.investment.profile?.riskToleranceName ?? 'Nije popunjen',
        ],
      ]);
      for (const warning of suitability.warnings) {
        this.pdf.drawNote(doc, `• ${warning}`);
      }
      const { fixes } = suitability.credit;
      const suggestions = fixes ? describeDebtFixes(fixes) : [];
      if (fixes && suggestions.length > 0) {
        this.pdf.drawNote(
          doc,
          `Da ${suitability.credit.minDscr ? `zarada pokrije sve rate ${toDscr(fixes.targetDtiPct)} puta` : `sve rate budu do ${fixes.targetDtiPct}% prihoda`}, dovoljno je jedno od ovoga:`,
        );
        for (const suggestion of suggestions) {
          this.pdf.drawNote(doc, `• ${suggestion}`);
        }
      }
    }

    const burden = suitability?.burden;
    if (burden) {
      drawTitle('RATA I PLATA KROZ GODINE');
      this.pdf.drawRows(doc, buildBurdenRows(burden));
      this.pdf.drawNote(
        doc,
        '• Samo ova rata, bez ostalih obaveza. Rast plate je pretpostavka: 3% je cilj Narodne banke za rast cena.',
      );
      doc.moveDown(0.6);
    }

    const readiness = suitability?.readiness;
    if (readiness) {
      drawTitle('KOLIKO STE SPREMNI ZA ZAHTEV');
      this.pdf.drawRows(doc, [
        [
          readiness.isPartial ? 'Ocena (nepotpuni podaci)' : 'Ocena',
          readiness.overall,
        ],
        ...readiness.items.map(
          ({ title, grade }): PdfRow => [title, grade ?? 'Nije uneto'],
        ),
        ['Prihod potvrđen dokumentom', readiness.incomeVerified ? 'Da' : 'Ne'],
      ]);
      for (const { title, fact, advice } of readiness.items) {
        this.pdf.drawNote(
          doc,
          `• ${title}: ${fact}${advice ? ` ${advice.text}` : ''}`,
        );
      }
      this.pdf.drawNote(
        doc,
        'Ocena je savet po našim pravilima. Nije kreditni rejting i ne znači da će zahtev biti odobren.',
      );
    }

    // --- KORAK 2B: MONTE CARLO I STRES TESTOVI (samo ako su sačuvani) ---
    const crisisTest = monthly?.crisisTest;
    if (crisisTest) {
      // Redovi i grafikon ostaju na istoj strani.
      drawTitle('AKO DOĐE KRIZA', 330);
      this.pdf.drawRows(doc, buildCrisisRows(crisisTest));
      this.pdf.drawLineChart(doc, {
        caption: 'Vaš novac bez krize i u krizi kao 2008. (EUR)',
        series: [
          {
            label: 'Bez krize',
            color: PDF_CHART_COLORS.reference,
            values: crisisTest.expectedMoneyByMonth,
          },
          {
            label: 'U krizi',
            color: PDF_CHART_COLORS.main,
            values: crisisTest.scenarios[0].moneyByMonth,
          },
        ],
        startLabel: 'Početak',
        endLabel: formatMonths(crisisTest.expectedMoneyByMonth.length - 1),
      });
      this.pdf.drawNote(
        doc,
        `• Kriza počinje odmah posle kupovine, uz stvarna kretanja cena iz tih godina. Plan izdržava ako u najgorem mesecu novac plaća bar 6 meseci bez prihoda.${
          crisisTest.usesSavings
            ? ''
            : ' Ušteđevina nije uneta, pa se računa samo novac koji ostaje posle učešća.'
        }`,
      );
      doc.moveDown(0.6);
    }

    const risk = simulation.result?.riskAnalysis;
    if (risk) {
      const mc = risk.monteCarlo;
      drawTitle('ANALIZA RIZIKA (MONTE CARLO I STRES TESTOVI)');
      this.pdf.drawRows(doc, [
        [
          'Verovatnoća uspeha self-fundinga',
          `${mc.successProbabilityPct}% (${mc.iterations} scenarija)`,
        ],
        [
          'Konačna vrednost portfolija p10 / p50 / p90',
          `${mc.finalPortfolioValue.p10} / ${mc.finalPortfolioValue.p50} / ${mc.finalPortfolioValue.p90} EUR`,
        ],
        [
          'Manjak iz džepa p50 / p90',
          `${mc.totalShortfall.p50} / ${mc.totalShortfall.p90} EUR`,
        ],
        [
          'Prosečan mesec iscrpljivanja',
          mc.averageDepletionMonth === null
            ? 'Portfolio se ne iscrpljuje'
            : `${mc.averageDepletionMonth}. mesec`,
        ],
        [
          'Očekivani prinos / volatilnost',
          `${mc.expectedAnnualReturnPct}% / ${mc.annualVolatilityPct}%`,
        ],
      ]);
      this.pdf.drawRows(
        doc,
        risk.stressTests.scenarios.map(
          (sc): PdfRow => [
            sc.label,
            sc.selfFundingSurvives
              ? 'Opstaje'
              : `Ne opstaje (manjak ${sc.totalShortfall} EUR)`,
          ],
        ),
      );
      this.pdf.drawNote(
        doc,
        '• Očekivani prinos je za svaki instrument niži od proseka za poslednjih 5 i 10 godina.',
      );
      for (const note of mc.notes) {
        this.pdf.drawNote(doc, `• ${note}`);
      }
    }

    // --- ZAKLJUČAK / PORUKA ---
    if (simulation.result?.message) {
      this.pdf.drawNote(doc, `Napomena: ${simulation.result.message}`);
    }

    this.pdf.drawFooters(
      doc,
      'LeaseWise Platforma - Poverljivi finansijski izveštaj',
    );

    return { doc, filename: fileName };
  }
}
