import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Feature } from 'src/common/entities/features.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { Repository } from 'typeorm';

@Injectable()
export class RemoveFeatureHandler {
  constructor(
    @InjectRepository(Feature)
    private readonly featureRepo: Repository<Feature>,
  ) {}

  async execute(id: number | string) {
    const feature = await this.featureRepo.findOne({
      where: { id: id as any },
    });

    if (!feature) {
      throw new EntityNotFoundException('Karakteristika', id);
    }

    try {
      await this.featureRepo.remove(feature);
      return { message: `Karakteristika sa ID-jem ${id} je uspešno obrisana.` };
    } catch (error: unknown) {
      const err = error as { code?: string };

      if (err.code === '23503') {
        throw new DomainConflictException(
          `Karakteristika '${feature.name}' se već koristi za neki predmet i ne može biti obrisana.`,
        );
      }
      throw error;
    }
  }
}
