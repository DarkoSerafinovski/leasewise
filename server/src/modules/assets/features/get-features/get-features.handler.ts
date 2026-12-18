import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Feature } from '../../../../common/entities/features.entity';
import { Repository } from 'typeorm';
import { GetFeaturesFilterDto } from './get-features.dto';

@Injectable()
export class GetFeaturesHandler {
  constructor(
    @InjectRepository(Feature)
    private readonly featureRepo: Repository<Feature>,
  ) {}

  async execute(filter: GetFeaturesFilterDto) {
    const { category } = filter;
    return await this.featureRepo.find({
      where: category ? { category } : {},
      order: { category: 'ASC', name: 'ASC' },
    });
  }
}
