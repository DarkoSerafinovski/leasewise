import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class FindOneProductHandler {
  constructor(
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async execute(id: string): Promise<FinancialProduct> {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: [
        'provider',
        'conditions',
        'conditions.index_rate_ref',
        'tax_rules',
        'eligibility_rules',
      ],
    });

    if (!product) {
      throw new EntityNotFoundException('Finansijski proizvod', id);
    }

    return product;
  }
}
