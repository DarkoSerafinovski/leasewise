import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditScoreCategory } from 'src/common/entities/credit-score-category.entity';
import { Repository } from 'typeorm';
import { CreateCreditScoreCategoryDto } from './create-category.dto';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateCategoryHandler {
  constructor(
    @InjectRepository(CreditScoreCategory)
    private readonly categoryRepo: Repository<CreditScoreCategory>,
  ) {}

  async execute(
    dto: CreateCreditScoreCategoryDto,
  ): Promise<CreditScoreCategory> {
    const existing = await this.categoryRepo.findOne({
      where: { grade: dto.grade },
    });

    if (existing) {
      throw new DomainConflictException(
        `Kategorija boniteta sa oznakom '${dto.grade}' već postoji.`,
      );
    }

    try {
      const category = this.categoryRepo.create(dto);
      return await this.categoryRepo.save(category);
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(
        'Greška pri pokušaju čuvanja nove kategorije u bazi.',
      );
    }
  }
}
