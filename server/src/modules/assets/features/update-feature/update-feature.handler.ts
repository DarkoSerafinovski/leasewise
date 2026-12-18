import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Feature } from 'src/common/entities/features.entity';
import { Repository } from 'typeorm';
import { UpdateFeatureDto } from './update-feature.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class UpdateFeatureHandler {
  constructor(
    @InjectRepository(Feature)
    private readonly featureRepo: Repository<Feature>,
  ) {}

  async execute(id: number | string, dto: UpdateFeatureDto) {
    const feature = await this.featureRepo.findOne({
      where: { id: id as any },
    });

    if (!feature) {
      throw new EntityNotFoundException('Karakteristika', id);
    }

    if (dto.name || dto.category) {
      const targetName = dto.name || feature.name;
      const targetCategory = dto.category || feature.category;

      const existing = await this.featureRepo.findOne({
        where: { name: targetName, category: targetCategory },
      });

      if (existing && existing.id !== feature.id) {
        throw new DomainConflictException(
          `Karakteristika '${targetName}' već postoji u kategoriji ${targetCategory}.`,
        );
      }
    }

    Object.assign(feature, dto);
    return await this.featureRepo.save(feature);
  }
}
