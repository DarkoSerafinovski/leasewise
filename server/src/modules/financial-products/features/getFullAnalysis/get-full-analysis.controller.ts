import { Controller, Get, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { CalculateAmortizationHandler } from './calculate-amortization.handler';
import { CalculateTaxBenefitsHandler } from './calculate-tax-benefits.handler';
import { CalculateAnalysisDto } from './calculate-analysis.dto';

@Controller('financial-products')
export class GetFullAnalysisController {
  constructor(
    private readonly calculateAmortizationHandler: CalculateAmortizationHandler,
    private readonly calculateTaxBenefitsHandler: CalculateTaxBenefitsHandler,
  ) {}

  @Get(':id/full-analysis')
  async getFullAnalysis(
    @Param('id', ParseUUIDPipe) productId: string,
    @Query() query: CalculateAnalysisDto,
    @CurrentUser('role') role: string,
  ) {
    const amortization = await this.calculateAmortizationHandler.execute(
      productId,
      query,
    );

    let taxAnalysis: any = null;
    if (role === 'business') {
      taxAnalysis = await this.calculateTaxBenefitsHandler.execute(productId, {
        assetPrice: query.assetPrice,
        residualValue: query.residualValue ?? null,
        totalInterest: amortization.totalInterest,
        annualRatePct: amortization.annualRate,
      });
    }

    return {
      product_id: productId,
      calculation_date: new Date(),
      ...amortization,
      taxAnalysis,
    };
  }
}
