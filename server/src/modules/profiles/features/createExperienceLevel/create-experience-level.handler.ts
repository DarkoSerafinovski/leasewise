import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceLevel } from 'src/common/entities/experience-levels.entity';
import { Repository } from 'typeorm';
import { CreateExperienceLevelDto } from './create-experience-level.dto';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateExperienceLevelHandler {
  constructor(
    @InjectRepository(ExperienceLevel)
    private readonly expRepo: Repository<ExperienceLevel>,
  ) {}

  async execute(dto: CreateExperienceLevelDto) {
    const existingLevel = await this.expRepo.findOne({
      where: [{ name: dto.name }, { access_level: dto.access_level }],
    });

    if (existingLevel) {
      if (existingLevel.name === dto.name) {
        throw new DomainConflictException(
          `Nivo iskustva sa nazivom "${dto.name}" već postoji.`,
        );
      }
      if (existingLevel.access_level === dto.access_level) {
        throw new DomainConflictException(
          `Nivo iskustva sa pristupnim nivoom ${dto.access_level} već postoji.`,
        );
      }
    }

    const el = this.expRepo.create(dto);
    return await this.expRepo.save(el);
  }
}
