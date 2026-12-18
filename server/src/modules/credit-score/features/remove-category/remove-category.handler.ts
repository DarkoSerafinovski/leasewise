import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditScoreCategory } from 'src/common/entities/credit-score-category.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class RemoveCategoryHandler {
  constructor(
    @InjectRepository(CreditScoreCategory)
    private readonly categoryRepo: Repository<CreditScoreCategory>,
  ) {}

  async execute(id: number): Promise<{ deleted: boolean; message: string }> {
    const category = await this.categoryRepo.findOne({ where: { id } });

    if (!category) {
      throw new EntityNotFoundException('Kreditna kategorija', id);
    }

    try {
      await this.categoryRepo.remove(category);
      return {
        deleted: true,
        message: `Kategorija '${category.grade}' je uspešno uklonjena.`,
      };
    } catch (error) {
      console.error(error);
      throw new ConflictException(
        'Nije moguće obrisati kategoriju jer postoje podaci koji zavise od nje.',
      );
    }
  }
}
