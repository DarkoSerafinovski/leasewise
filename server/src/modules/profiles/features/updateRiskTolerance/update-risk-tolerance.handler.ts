import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';
import { Repository } from 'typeorm';
import { CreateRiskToleranceDto } from '../createRiskTolerance/create-risk-tolerance.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class UpdateRiskToleranceHandler {
  constructor(
    @InjectRepository(RiskTolerance)
    private readonly riskRepo: Repository<RiskTolerance>,
  ) {}

  async execute(id: number, dto: Partial<CreateRiskToleranceDto>) {
    const risk = await this.riskRepo.findOne({ where: { id } });
    if (!risk) {
      throw new EntityNotFoundException('Nivo rizika');
    }

    if (dto.name && dto.name !== risk.name) {
      const existingName = await this.riskRepo.findOne({
        where: { name: dto.name },
      });
      if (existingName) {
        throw new DomainConflictException(
          `Nivo rizika sa nazivom "${dto.name}" već postoji.`,
        );
      }
    }

    if (
      dto.max_risk_score !== undefined &&
      dto.max_risk_score !== risk.max_risk_score
    ) {
      const existingScore = await this.riskRepo.findOne({
        where: { max_risk_score: dto.max_risk_score },
      });
      if (existingScore) {
        throw new DomainConflictException(
          `Nivo rizika sa skorom ${dto.max_risk_score} već postoji.`,
        );
      }
    }

    Object.assign(risk, dto);
    await this.riskRepo.save(risk);

    return { success: true, message: 'Nivo rizika je uspešno ažuriran.' };
  }
}
