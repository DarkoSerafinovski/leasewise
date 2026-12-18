import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class CalculateTaxBenefitsHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async execute(productId: string, monthlyPayment: number) {
    const product = await this.productRepo.findOne({
      where: { id: productId },
      relations: ['tax_rules'],
    });

    if (!product) {
      throw new EntityNotFoundException('Finansijski proizvod', productId);
    }

    if (!product.tax_rules) {
      throw new EntityNotFoundException('Poreska pravila');
    }

    const { tax_rules } = product;
    const corporateTaxRate = 0.15;

    const vatSavings =
      monthlyPayment * (Number(tax_rules.vat_deductible_pct) / 100);

    const taxableExpense =
      (monthlyPayment - vatSavings) *
      (Number(tax_rules.expense_recognition_pct) / 100);

    const incomeTaxSavings = taxableExpense * corporateTaxRate;

    const totalMonthlySavings = vatSavings + incomeTaxSavings;

    return {
      vatSavings: Number(vatSavings.toFixed(2)),
      incomeTaxSavings: Number(incomeTaxSavings.toFixed(2)),
      totalMonthlySavings: Number(totalMonthlySavings.toFixed(2)),
      netMonthlyCost: Number((monthlyPayment - totalMonthlySavings).toFixed(2)),
    };
  }
}
