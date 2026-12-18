import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceLevel } from 'src/common/entities/experience-levels.entity';
import { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';
import { Repository } from 'typeorm';

@Injectable()
export class GetOptionsHandler {
  constructor(
    @InjectRepository(RiskTolerance)
    private readonly riskRepo: Repository<RiskTolerance>,
    @InjectRepository(ExperienceLevel)
    private readonly expRepo: Repository<ExperienceLevel>,
  ) {}

  async execute() {
    const [risks, experiences] = await Promise.all([
      this.riskRepo.find({
        order: {
          max_risk_score: 'ASC',
        },
      }),
      this.expRepo.find({
        order: {
          access_level: 'ASC',
        },
      }),
    ]);

    return { risks, experiences };
  }
}
