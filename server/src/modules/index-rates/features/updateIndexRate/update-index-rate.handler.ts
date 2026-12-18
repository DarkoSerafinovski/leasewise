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

    Object.assign(rate, dto);

    return await this.indexRateRepo.save(rate);
  }
}
