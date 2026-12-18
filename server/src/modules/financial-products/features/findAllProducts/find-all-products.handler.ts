import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllProductsHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async execute(): Promise<FinancialProduct[]> {
    return await this.productRepo.find({
      where: { is_active: true },
      relations: [
        'provider',
        'conditions',
        'conditions.index_rate_ref',
        'tax_rules',
        'eligibility_rules',
      ],
      order: {
        created_at: 'DESC',
      },
    });
  }
}
