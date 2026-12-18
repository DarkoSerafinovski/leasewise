import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository, QueryFailedError } from 'typeorm';

@Injectable()
export class DeleteRiskLevelHandler {
  constructor(
    @InjectRepository(RiskTolerance)
    private readonly riskRepo: Repository<RiskTolerance>,
  ) {}

  async execute(id: number) {
    const riskLevel = await this.riskRepo.findOne({ where: { id } });
    if (!riskLevel) {
      throw new EntityNotFoundException('Nivo rizika');
    }

    try {
      await this.riskRepo.remove(riskLevel);
      return { success: true, message: 'Nivo rizika je uspešno obrisan.' };
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as any).code === '23503'
      ) {
        throw new DomainConflictException(
          'Nije moguće obrisati ovaj nivo rizika jer se već koristi u profilima investitora.',
        );
      }

      throw error;
    }
  }
}
