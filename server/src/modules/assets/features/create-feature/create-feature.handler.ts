import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Feature } from 'src/common/entities/features.entity';
import { Repository } from 'typeorm';
import { CreateFeatureDto } from './create-feature.dto';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateFeatureHandler {
  constructor(
    @InjectRepository(Feature)
    private readonly featureRepo: Repository<Feature>,
  ) {}

  async execute(dto: CreateFeatureDto) {
    const existing = await this.featureRepo.findOne({
      where: { name: dto.name, category: dto.category },
    });

    if (existing) {
      throw new DomainConflictException(
        `Karakteristika '${dto.name}' već postoji u kategoriji ${dto.category}.`,
      );
    }

    const feature = this.featureRepo.create(dto);
    return await this.featureRepo.save(feature);
  }
}
