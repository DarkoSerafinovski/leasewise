import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';
import { Repository } from 'typeorm';
import { CreateRiskToleranceDto } from './create-risk-tolerance.dto';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateRiskToleranceHandler {
  constructor(
    @InjectRepository(RiskTolerance)
    private readonly riskRepo: Repository<RiskTolerance>,
  ) {}

  async execute(dto: CreateRiskToleranceDto) {
    const existingRisk = await this.riskRepo.findOne({
      where: [{ name: dto.name }, { max_risk_score: dto.max_risk_score }],
    });

    if (existingRisk) {
      if (existingRisk.name === dto.name) {
        throw new DomainConflictException(
          `Nivo rizika sa nazivom "${dto.name}" već postoji.`,
        );
      }
      if (existingRisk.max_risk_score === dto.max_risk_score) {
        throw new DomainConflictException(
          `Nivo rizika sa maksimalnim skorom ${dto.max_risk_score} već postoji.`,
        );
      }
    }

    const rt = this.riskRepo.create(dto);
    return await this.riskRepo.save(rt);
  }
}
