import { buildFinancialPlan } from 'src/common/finance/financial-plan';
import { resolveInvestmentCostRates } from 'src/common/finance/investment-account';
import { PdfLayoutService } from 'src/common/pdf/pdf-layout.service';
import type { GetUserByIdHandler } from 'src/modules/users/features/getUserById/get-user-by-id.handler';
import type {
  BuildPlanHandler,
  PlanView,
} from '../buildPlan/build-plan.handler';
import { ExportPlanPdfHandler } from './export-plan-pdf.handler';

const now = new Date('2026-12-29T12:00:00Z');

const emptyPlan = (isCompany: boolean): PlanView => ({
  ...buildFinancialPlan({
    now,
    isCompany,
    income: {
      monthlyNetIncome: null,
      externalMonthlyDebt: 0,
      creditLimitsMonthly: 0,
      source: 'none',
    },
    savings: null,
    quiz: 'missing',
    vehicle: null,
    financings: [],
    expectedReturnPct: null,
    costs: resolveInvestmentCostRates(),
  }),
  generatedAt: now.toISOString(),
  isCompany,
  vehicle: null,
  crisis: null,
  business: null,
});

describe('ExportPlanPdfHandler', () => {
  const pdf = new PdfLayoutService();
  const drawn: string[] = [];
  jest
    .spyOn(pdf, 'drawSectionTitle')
    .mockImplementation((_, title) => void drawn.push(title));
  const handler = new ExportPlanPdfHandler(
    {} as BuildPlanHandler,
    {} as GetUserByIdHandler,
    pdf,
  );

  it.each([
    [false, 'GDE STE DANAS'],
    [true, 'GDE JE FIRMA DANAS'],
  ])(
    'prazan profil daje PDF bez praznih odeljaka (firma: %s)',
    async (isCompany, first) => {
      drawn.length = 0;
      const file = await handler.render(
        emptyPlan(isCompany),
        'Čedomir Šljivić',
      );
      expect(file.subarray(0, 5).toString()).toBe('%PDF-');
      expect(drawn).toEqual([
        `1. ${first}`,
        '2. ŠTA DA URADITE, PO REDU',
        '3. KAKO JE RAČUNATO',
      ]);
    },
  );
});
