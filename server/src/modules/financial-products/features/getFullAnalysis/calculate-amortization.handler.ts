import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FinancialProduct } from '../../../../common/entities/financial-product.entity';
import { Repository } from 'typeorm';
import { CalculateAnalysisDto } from './calculate-analysis.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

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
        `Izabrani period otplate od ${months} meseci premašuje maksimalni dozvoljeni period otplate od ${maxTenure} meseci za ovaj finansijski proizvod.`,
      );
    }

    const principal = assetPrice - downPayment;

    let annualRate = Number(conditions.nominal_interest_rate);

    if (conditions.is_variable && conditions.index_rate_ref) {
      annualRate += Number(conditions.index_rate_ref.current_value);
    }

    const monthlyRate = annualRate / 100 / 12;

    const monthlyPayment =
      (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
      (Math.pow(1 + monthlyRate, months) - 1);

    return {
      monthlyPayment: Number(monthlyPayment.toFixed(2)),
      totalRepayment: Number((monthlyPayment * months).toFixed(2)),
      totalInterest: Number((monthlyPayment * months - principal).toFixed(2)),
      principal,
      annualRate,
      tenureMonthsUsed: months, // Korisno da vratimo nazad u odgovoru
    };
  }
}
