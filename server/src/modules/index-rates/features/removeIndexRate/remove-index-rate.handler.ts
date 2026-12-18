import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class RemoveIndexRateHandler {
  constructor(
    @InjectRepository(IndexRate)
    private readonly indexRateRepo: Repository<IndexRate>,
  ) {}

  async execute(id: string) {
    const rate = await this.indexRateRepo.findOne({ where: { id } });
    if (!rate) {
      throw new EntityNotFoundException('Referentna stopa');
    }

    await this.indexRateRepo.remove(rate);
    return {
      success: true,
      message: 'Referentna stopa je uspešno obrisana.',
    };
  }
}
