import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditScoreCategory } from 'src/common/entities/credit-score-category.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class FindOneCategoryHandler {
  constructor(
    @InjectRepository(CreditScoreCategory)
    private readonly categoryRepo: Repository<CreditScoreCategory>,
  ) {}

  async execute(id: number): Promise<CreditScoreCategory> {
    const category = await this.categoryRepo.findOne({ where: { id } });

    if (!category) {
      throw new EntityNotFoundException('Kreditna kategorija', id);
    }

    return category;
  }
}
