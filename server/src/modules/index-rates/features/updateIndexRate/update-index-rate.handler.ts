import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { Repository } from 'typeorm';
import { UpdateIndexRateDto } from './update-index-rate.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class UpdateIndexRateHandler {
  constructor(
    @InjectRepository(IndexRate)
    private readonly indexRateRepo: Repository<IndexRate>,
  ) {}

  async execute(id: string, dto: UpdateIndexRateDto) {
    const rate = await this.indexRateRepo.findOne({ where: { id } });
    if (!rate) {
      throw new EntityNotFoundException('Referentna stopa');
    }

    // Naziv sme da se menja i bez uticaja na poreklo vrednosti.
    if (
      dto.current_value !== undefined &&
      dto.current_value !== Number(rate.current_value)
    ) {
      rate.source_period = null;
    }
    Object.assign(rate, dto);

    return await this.indexRateRepo.save(rate);
  }
}
