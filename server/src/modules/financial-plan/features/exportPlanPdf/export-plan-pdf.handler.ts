import { Injectable } from '@nestjs/common';
import type { User } from 'src/common/entities/user.entity';
import {
  INFLATION_PCT,
  type PlanLater,
  type PlanToday,
} from 'src/common/finance/financial-plan';
import type { CreditCapacity } from 'src/common/finance/suitability';
import {
  PDF_CHART_COLORS,
  PdfLayoutService,
  type CreatePdfOptions,
  type PdfRow,
} from 'src/common/pdf/pdf-layout.service';
import { formatMonths, formatYears } from 'src/common/text/months';
import { GetUserByIdHandler } from 'src/modules/users/features/getUserById/get-user-by-id.handler';
import {
  BuildPlanHandler,
  type PlanView,
} from '../buildPlan/build-plan.handler';

const money = (value: number) =>
  `${Math.round(value).toLocaleString('sr-Latn-RS')} €`;

const number = (value: number) =>
  value.toLocaleString('sr-Latn-RS', { maximumFractionDigits: 2 });

const percent = (value: number) => `${number(value)}%`;

const comparedToCash = (value: number) =>
  Math.abs(value) < 1
    ? 'isto kao keš'
    : `${money(Math.abs(value))} ${value > 0 ? 'više' : 'manje'} nego uz keš`;

const CRISIS_STATUS = {
  ok: 'plan izdržava',
  caution: 'plan izdržava uz napor',
  bad: 'plan ne izdržava',
} as const;

function getOwnerName({ individualProfile, businessProfile }: User): string {
  return individualProfile
    ? `${individualProfile.first_name} ${individualProfile.last_name}`
    : (businessProfile?.company_name ?? '');
}

function buildTodayRows(today: PlanToday, isCompany: boolean): PdfRow[] {
  const rows: PdfRow[] = [
    [
      isCompany ? 'Zarada firme posle poreza, mesečno' : 'Prihod mesečno',
      today.monthlyIncome === null ? 'nije unet' : money(today.monthlyIncome),
    ],
    ['Rate, kartice i minus mesečno', money(today.obligations)],
  ];
  if (today.freeMonthly !== null) {
    rows.push(['Ostaje posle obaveza', money(today.freeMonthly)]);
  }
  if (today.debtSharePct !== null) {
    rows.push(['Na obaveze ide', percent(today.debtSharePct)]);
  }
  rows.push([
    isCompany ? 'Raspoloživ novac' : 'Ušteđevina',
    today.savings === null ? 'nije uneta' : money(today.savings),
  ]);
  if (today.reserveMonths !== null) {
    rows.push([
      'Pokriva sadašnje obaveze',
      formatMonths(Math.floor(today.reserveMonths)),
    ]);
  }
  return rows;
}

function buildVehicleRows(
  { vehicle, crisis }: PlanView,
  capacity: CreditCapacity | null,
): PdfRow[] {
  if (!vehicle) return [];
  const rows: PdfRow[] = [
    ['Vozilo', vehicle.name],
    ['Cena', money(vehicle.assetPrice)],
    ['Učešće i obrada', money(vehicle.downPayment + vehicle.processingFee)],
    [
      vehicle.isRental ? 'Zakupnina' : 'Rata',
      `${money(vehicle.monthlyPayment)}, ${formatMonths(vehicle.months)}`,
    ],
  ];
  if (vehicle.holdingCost !== null) {
    rows.push([
      'Servisi i osiguranje mesečno, bez goriva',
      money(vehicle.holdingCost),
    ]);
  }
  if (capacity?.dscr != null) {
    rows.push([
      'Zarada pokriva sve rate',
      `${number(capacity.dscr)} puta, traži se bar ${number(capacity.minDscr ?? 0)}`,
    ]);
  } else if (capacity?.projectedDtiPct != null) {
    rows.push([
      'Sve rate zajedno, od prihoda',
      `${percent(capacity.projectedDtiPct)}, granica ponude ${percent(capacity.maxDtiAllowedPct)}`,
    ]);
  }
  rows.push([
    `Na kraju, posle ${vehicle.months} mes.`,
    comparedToCash(vehicle.advantageVsCash),
  ]);
  if (crisis) {
    rows.push([
      `Najteži slučaj: ${crisis.label}`,
      `${comparedToCash(crisis.advantageVsCash)}, ${CRISIS_STATUS[crisis.status]}`,
    ]);
  }
  return rows;
}

function buildBusinessRows({ business }: PlanView): PdfRow[] {
  const rows: PdfRow[] = [];
  const shield = business?.taxShield;
  if (shield?.applicable && shield.cash && shield.financed) {
    const difference = shield.savingsVsCash ?? 0;
    rows.push(
      ['Manji porez uz kupovinu za keš', money(shield.cash.total)],
      ['Manji porez uz finansiranje', money(shield.financed.total)],
      [
        'Finansiranje štedi poreza',
        `${money(Math.abs(difference))} ${difference >= 0 ? 'više' : 'manje'} od keša`,
      ],
    );
    if (shield.annualRatePct != null && shield.afterTaxRatePct != null) {
      rows.push([
        'Kamata / kamata posle poreza',
        `${percent(shield.annualRatePct)} / ${percent(shield.afterTaxRatePct)}`,
      ]);
    }
  }
  const businessCase = business?.case;
  if (businessCase) {
    const { ownBusiness, vehicleEarnings } = businessCase;
    rows.push(
      [
        'Novac ostaje u poslu: isplati se kada posao donosi',
        ownBusiness.breakEvenReturnPct === null
          ? 'keš je uvek bolji'
          : `preko ${percent(ownBusiness.breakEvenReturnPct)} godišnje`,
      ],
      [
        'Vozilo pokriva ratu, servise i osiguranje uz zaradu od',
        `${money(vehicleEarnings.requiredMonthlyIncome)} mesečno`,
      ],
    );
  }
  return rows;
}

function buildLaterRows(later: PlanLater): PdfRow[] {
  return later.outcomes.flatMap((item): PdfRow[] => [
    [
      `Za ${formatYears(item.years)}: bez zarade / pola prinosa / očekivano`,
      `${money(item.saved)} / ${money(item.cautious)} / ${money(item.expected)}`,
    ],
    ['   Očekivano, u današnjim cenama', money(item.expectedToday)],
  ]);
}

@Injectable()
export class ExportPlanPdfHandler {
  constructor(
    private readonly buildPlan: BuildPlanHandler,
    private readonly users: GetUserByIdHandler,
    private readonly pdf: PdfLayoutService,
  ) {}

  async execute(userId: string, simulationId?: string): Promise<Buffer> {
    const [plan, user] = await Promise.all([
      this.buildPlan.execute(userId, simulationId),
      this.users.execute(userId),
    ]);
    return this.render(plan, getOwnerName(user));
  }

  render(
    plan: PlanView,
    ownerName: string,
    options: CreatePdfOptions = {},
  ): Promise<Buffer> {
    const { pdf } = this;
    const { later, isCompany } = plan;
    const doc = pdf.createDocument(options);
    let section = 0;
    const title = (text: string, contentHeight = 0) =>
      pdf.drawSectionTitle(doc, `${++section}. ${text}`, contentHeight);
    const note = (text: string) => {
      pdf.drawNote(doc, text);
      doc.moveDown(1);
    };

    pdf.drawHeader(
      doc,
      isCompany ? 'Finansijski plan firme' : 'Moj finansijski plan',
    );
    pdf.drawMeta(
      doc,
      `${ownerName}, ${new Date(plan.generatedAt).toLocaleDateString('sr-Latn-RS', { timeZone: 'Europe/Belgrade' })}`,
    );

    title(isCompany ? 'GDE JE FIRMA DANAS' : 'GDE STE DANAS');
    pdf.drawRows(doc, buildTodayRows(plan.today, isCompany));

    if (plan.vehicle) {
      title('VOZILO KOJE PLANIRATE');
      pdf.drawRows(doc, buildVehicleRows(plan, plan.capacity));
    }

    title('ŠTA DA URADITE, PO REDU', 40);
    doc.moveDown(0.4);
    pdf.drawSteps(doc, plan.steps);

    const businessRows = buildBusinessRows(plan);
    if (businessRows.length > 0) {
      title('POREZ I POSAO');
      pdf.drawRows(doc, businessRows);
      note(
        'Poreska ušteda važi samo ako firma ima oporezivu dobit i nije uračunata u poređenje sa kešom. Proverite je sa knjigovođom.',
      );
    }

    if (later) {
      title('POSLE POSLEDNJE RATE', 170);
      note(
        later.monthlyAmount > 0
          ? `Šta ako ${money(later.monthlyAmount)} mesečno, koliko je bila rata, nastavite da ulažete${later.startMoney > 0 ? `, uz ${money(later.startMoney)} koje već imate uloženo` : ''}.`
          : `Šta ako ${money(later.startMoney)}, koliko bi ostalo u ulaganju, ne dirate.`,
      );
      const years = later.outcomes[later.outcomes.length - 1].years;
      pdf.drawLineChart(doc, {
        caption: 'Novac posle poreza i provizije, u evrima',
        series: [
          {
            label: `očekivani prinos ${percent(later.expectedReturnPct)}`,
            color: PDF_CHART_COLORS.main,
            values: later.byMonth.expected,
          },
          {
            label: 'upola manji prinos',
            color: PDF_CHART_COLORS.second,
            values: later.byMonth.cautious,
          },
          {
            label: 'bez zarade',
            color: PDF_CHART_COLORS.reference,
            values: later.byMonth.saved,
          },
        ],
        startLabel: 'poslednja rata',
        endLabel: `${formatYears(years)} kasnije`,
      });
      pdf.drawRows(doc, buildLaterRows(later));
    }

    title('KAKO JE RAČUNATO', 40);
    note(
      [
        'Prihod, dugovi i ušteđevina su sa profila na dan izrade plana. Datumi polaze od toga da ugovor potpisujete ovog meseca.',
        plan.vehicle
          ? `Uslovi za vozilo su iz simulacije sačuvane ${new Date(plan.vehicle.savedAt).toLocaleDateString('sr-Latn-RS', { timeZone: 'Europe/Belgrade' })}, pa pre potpisa tražite sadašnju ponudu.`
          : '',
        later
          ? `Prinos ulaganja je procena iz ranijih godina i niko ga ne garantuje. Današnje cene su računate uz inflaciju od ${INFLATION_PCT}% godišnje.`
          : '',
        'Ovo je informativan obračun, a ne investicioni, poreski ni pravni savet.',
      ]
        .filter(Boolean)
        .join(' '),
    );

    pdf.drawFooters(doc, 'Leasewise, finansijski plan');
    return pdf.toBuffer(doc);
  }
}
