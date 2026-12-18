import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditScoreCategory } from 'src/common/entities/credit-score-category.entity';
import { Repository } from 'typeorm';
import { UpdateCreditScoreCategoryDto } from './update-category.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class UpdateCategoryHandler {
  constructor(
    @InjectRepository(CreditScoreCategory)
    private readonly categoryRepo: Repository<CreditScoreCategory>,
  ) {}

  async execute(
    id: number,
    dto: UpdateCreditScoreCategoryDto,
  ): Promise<CreditScoreCategory> {
    const category = await this.categoryRepo.findOne({ where: { id } });

    if (!category) {
      throw new EntityNotFoundException('Kreditna kategorija', id);
    }

    try {
      const updatedCategory = Object.assign(category, dto);
      return await this.categoryRepo.save(updatedCategory);
    } catch (error) {
      console.error(error);
      throw new BusinessValidationException(
        `Neuspešno ažuriranje kategorije sa ID-jem ${id}.`,
      );
    }
  }
}
