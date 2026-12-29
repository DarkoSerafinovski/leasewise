import { formatMonths } from 'src/common/text/months';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FinancialProduct } from '../../../../common/entities/financial-product.entity';
import { Repository } from 'typeorm';
import { CalculateAnalysisDto } from './calculate-analysis.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import {
  assertValidTenure,
  resolveContractAnnualRatePct,
} from 'src/common/finance/loan-math';
import { calculateProductInstallment } from 'src/common/finance/product-installment';

@Injectable()
export class CalculateAmortizationHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async execute(productId: string, query: CalculateAnalysisDto) {
    const { assetPrice, downPayment, loanTermMonths } = query;
    const product = await this.productRepo.findOne({
      where: { id: productId },
      relations: ['conditions', 'conditions.index_rate_ref'],
    });

    if (!product) {
      throw new EntityNotFoundException('Finansijski proizvod', productId);
    }

    if (!product.conditions) {
      throw new EntityNotFoundException('Tehnički uslovi');
    }

    const { conditions } = product;

    // Provera da li je uneti period otplate veći od maksimalno dozvoljenog za ovaj proizvod
    const maxTenure = conditions.max_tenure_months;
    const months = loanTermMonths ? loanTermMonths : maxTenure;

    if (months > maxTenure) {
      throw new BusinessValidationException(
        `Izabrani rok otplate (${formatMonths(months)}) duži je od najdužeg dozvoljenog za ovaj finansijski proizvod (${formatMonths(maxTenure)}).`,
      );
    }

    assertValidTenure(months);

    const principal = assetPrice - downPayment;

    // Rata se računa iz ugovorne stope (nominalna + indeks kod varijabilnih).
    // EKS (effective_interest_rate) se ne koristi za ratu (vidi loan-math.ts).
    const annualRate = resolveContractAnnualRatePct(conditions);

    // Pri 0% kamate vraća linearnu otplatu glavnice, a ne NaN.
    const { monthlyPayment, totalInterest, returnedValue } =
      calculateProductInstallment({
        productType: product.product_type,
        principal,
        annualRatePct: annualRate,
        months,
        residualValue: query.residualValue,
      });

    return {
      monthlyPayment: Number(monthlyPayment.toFixed(2)),
      totalRepayment: Number((monthlyPayment * months).toFixed(2)),
      totalInterest: Number(totalInterest.toFixed(2)),
      principal,
      returnedValue: Number(returnedValue.toFixed(2)),
      annualRate,
      tenureMonthsUsed: months, // Korisno da vratimo nazad u odgovoru
    };
  }
}
