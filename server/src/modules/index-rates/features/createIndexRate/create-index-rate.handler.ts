import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { Repository } from 'typeorm';
import { CreateIndexRateDto } from './create-index-rate.dto';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateIndexRateHandler {
  constructor(
    @InjectRepository(IndexRate)
    private readonly indexRateRepo: Repository<IndexRate>,
  ) {}

  async execute(dto: CreateIndexRateDto) {
    const existing = await this.indexRateRepo.findOne({
      where: { name: dto.name },
    });
    if (existing) {
      throw new DomainConflictException(
        `Referentna stopa ${dto.name} već postoji.`,
      );
    }
    const rate = this.indexRateRepo.create(dto);
    return await this.indexRateRepo.save(rate);
  }
}
