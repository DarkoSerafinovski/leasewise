import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditScoreCategory } from 'src/common/entities/credit-score-category.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class ToggleCategoryActivationHandler {
  constructor(
    @InjectRepository(CreditScoreCategory)
    private readonly categoryRepo: Repository<CreditScoreCategory>,
  ) {}

  async execute(categoryId: number): Promise<CreditScoreCategory> {
    const category = await this.categoryRepo.findOneBy({ id: categoryId });
    if (!category) {
      throw new EntityNotFoundException('Kreditna kategorija', categoryId);
    }

    category.is_active = !category.is_active;
    return await this.categoryRepo.save(category);
  }
}
