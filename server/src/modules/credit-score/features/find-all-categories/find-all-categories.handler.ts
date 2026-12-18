import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditScoreCategory } from 'src/common/entities/credit-score-category.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllCategoriesHandler {
  constructor(
    @InjectRepository(CreditScoreCategory)
    private readonly categoryRepo: Repository<CreditScoreCategory>,
  ) {}

  async execute(): Promise<CreditScoreCategory[]> {
    return await this.categoryRepo.find({
      order: { min_score_threshold: 'DESC' },
    });
  }
}
