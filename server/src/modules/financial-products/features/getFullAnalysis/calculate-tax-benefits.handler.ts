import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';
import { isRental } from 'src/common/finance/product-installment';
import { calculateTaxShield } from 'src/common/finance/tax-shield';

export interface TaxBenefitsInput {
  assetPrice: number;
  residualValue: number | null;
  totalInterest: number;
  annualRatePct: number;
}

@Injectable()
export class CalculateTaxBenefitsHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async execute(productId: string, input: TaxBenefitsInput) {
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

    // Ista formula kao u simulaciji (common/finance/tax-shield.ts), bez troška obrade.
    // Ovaj endpoint nema podatak o PDV statusu firme, pa pretpostavlja obveznika PDV-a.
    const shield = calculateTaxShield({
      ...input,
      isRental: isRental(product.product_type),
      processingFee: 0,
      rules: product.tax_rules,
      isVatPayer: true,
    });
    const round = (value: number) => Number(value.toFixed(2));

    return {
      cashTaxSavings: round(shield.cash.total),
      financedTaxSavings: round(shield.financed.total),
      savingsVsCash: round(shield.savingsVsCash),
      financingCostAfterTax: round(shield.financingCostAfterTax),
      afterTaxRatePct: round(shield.afterTaxRatePct),
    };
  }
}
