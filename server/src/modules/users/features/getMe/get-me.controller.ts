import { Controller, Get } from '@nestjs/common';
import { GetUserByIdHandler } from '../getUserById/get-user-by-id.handler';
import {
  resolveIncomeAndExternalDebt,
  toDscr,
} from 'src/common/finance/suitability';
import { isIncomeVerified } from 'src/common/finance/income-proof';
import { calculateDtiPercent } from 'src/common/finance/loan-math';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('users')
export class GetMeController {
  constructor(private readonly getUserByIdHandler: GetUserByIdHandler) {}

  @Get('me')
  async getMe(@CurrentUser('userId') id: string) {
    const user = await this.getUserByIdHandler.execute(id);
    const {
      monthlyNetIncome,
      externalMonthlyDebt,
      creditLimitsMonthly,
      source,
    } = resolveIncomeAndExternalDebt(user);
    // Udeo prihoda koji već ide na rate, null kada prihod nije poznat.
    const debtRatioPct =
      monthlyNetIncome === null
        ? null
        : calculateDtiPercent(externalMonthlyDebt, monthlyNetIncome);
    return Object.assign(user, {
      debtRatioPct,
      // Samo za firme; null i kada firma nema nijednu ratu.
      dscr: source === 'business' ? toDscr(debtRatioPct) : null,
      creditLimitsMonthly,
      monthlyIncome: monthlyNetIncome,
      monthlyObligations: externalMonthlyDebt,
      incomeVerified: isIncomeVerified(user),
      hasPassword: await this.getUserByIdHandler.hasPassword(id),
    });
  }
}
