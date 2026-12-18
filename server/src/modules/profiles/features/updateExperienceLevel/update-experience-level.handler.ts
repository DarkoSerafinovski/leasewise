import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceLevel } from 'src/common/entities/experience-levels.entity';
import { Repository } from 'typeorm';
import { CreateExperienceLevelDto } from '../createExperienceLevel/create-experience-level.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class UpdateExperienceLevelHandler {
  constructor(
    @InjectRepository(ExperienceLevel)
    private readonly expRepo: Repository<ExperienceLevel>,
  ) {}

  async execute(id: number, dto: Partial<CreateExperienceLevelDto>) {
    const experience = await this.expRepo.findOne({ where: { id } });
    if (!experience) {
      throw new EntityNotFoundException('Nivo iskustva');
    }

    if (dto.name && dto.name !== experience.name) {
      const existingName = await this.expRepo.findOne({
        where: { name: dto.name },
      });
      if (existingName) {
        throw new DomainConflictException(
          `Nivo iskustva sa nazivom "${dto.name}" već postoji.`,
        );
      }
    }

    if (
      dto.access_level !== undefined &&
      dto.access_level !== experience.access_level
    ) {
      const existingLevel = await this.expRepo.findOne({
        where: { access_level: dto.access_level },
      });
      if (existingLevel) {
        throw new DomainConflictException(
          `Nivo iskustva sa pristupnim nivoom ${dto.access_level} već postoji.`,
        );
      }
    }

    Object.assign(experience, dto);
    await this.expRepo.save(experience);

    return { success: true, message: 'Nivo iskustva je uspešno ažuriran.' };
  }
}
