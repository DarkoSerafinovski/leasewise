import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllIndexRatesHandler {
  constructor(
    @InjectRepository(IndexRate)
    private readonly indexRateRepo: Repository<IndexRate>,
  ) {}

  async execute() {
    return await this.indexRateRepo.find();
  }
}
