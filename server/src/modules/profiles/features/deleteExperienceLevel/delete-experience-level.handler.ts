import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceLevel } from 'src/common/entities/experience-levels.entity';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository, QueryFailedError } from 'typeorm';

@Injectable()
export class DeleteExperienceLevelHandler {
  constructor(
    @InjectRepository(ExperienceLevel)
    private readonly expRepo: Repository<ExperienceLevel>,
  ) {}

  async execute(id: number) {
    const experienceLevel = await this.expRepo.findOne({ where: { id } });
    if (!experienceLevel) {
      throw new EntityNotFoundException('Nivo iskustva');
    }

    try {
      await this.expRepo.remove(experienceLevel);
      return { success: true, message: 'Nivo iskustva je uspešno obrisan.' };
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as any).code === '23503'
      ) {
        throw new DomainConflictException(
          'Nije moguće obrisati ovaj nivo iskustva jer se već koristi u profilima investitora.',
        );
      }

      throw error;
    }
  }
}
