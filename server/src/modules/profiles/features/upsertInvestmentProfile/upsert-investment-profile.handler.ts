import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceLevel } from 'src/common/entities/experience-levels.entity';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';
import {
  deriveAccessLevel,
  deriveRiskScore,
  pickLevel,
} from 'src/common/finance/risk-quiz';
import { Repository } from 'typeorm';
import { toRiskProfileView } from '../../risk-profile-view';
import { UpsertInvestmentProfileDto } from './upsert-investment-profile.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class UpsertInvestmentProfileHandler {
  constructor(
    @InjectRepository(RiskTolerance)
    private readonly riskRepo: Repository<RiskTolerance>,
    @InjectRepository(ExperienceLevel)
    private readonly expRepo: Repository<ExperienceLevel>,
    @InjectRepository(InvestmentProfile)
    private readonly profileRepo: Repository<InvestmentProfile>,
  ) {}

  async execute(userId: string, dto: UpsertInvestmentProfileDto) {
    const [risks, experiences, existing] = await Promise.all([
      this.riskRepo.find(),
      this.expRepo.find(),
      this.profileRepo.findOne({ where: { user_id: userId } }),
    ]);
    const risk = pickLevel(
      risks,
      (level) => Number(level.max_risk_score),
      deriveRiskScore(dto),
    );
    const experience = pickLevel(
      experiences,
      (level) => Number(level.access_level),
      deriveAccessLevel(dto),
    );

    if (!risk) {
      throw new EntityNotFoundException('Nivo rizika');
    }

    if (!experience) {
      throw new EntityNotFoundException('Nivo iskustva');
    }

    const profile = this.profileRepo.create({
      ...existing,
      user_id: userId,
      risk_tolerance_id: risk.id,
      experience_level_id: experience.id,
      horizon: dto.horizon,
      loss_capacity: dto.lossCapacity,
      last_test_date: new Date(),
    });
    await this.profileRepo.save(profile);

    return toRiskProfileView({
      ...profile,
      risk_tolerance: risk,
      experience_level: experience,
    });
  }
}
