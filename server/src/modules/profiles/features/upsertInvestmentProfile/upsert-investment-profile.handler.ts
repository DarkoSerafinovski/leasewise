import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceLevel } from 'src/common/entities/experience-levels.entity';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';
import { Repository } from 'typeorm';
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
    const [risk, exp] = await Promise.all([
      this.riskRepo.findOne({ where: { id: dto.risk_tolerance_id } }),
      this.expRepo.findOne({ where: { id: dto.experience_level_id } }),
    ]);

    if (!risk) {
      throw new EntityNotFoundException('Nivo rizika');
    }

    if (!exp) {
      throw new EntityNotFoundException('Nivo iskustva');
    }

    let profile = await this.profileRepo.findOne({
      where: { user_id: userId },
    });

    if (profile) {
      Object.assign(profile, dto);
      profile.last_test_date = new Date();
    } else {
      profile = this.profileRepo.create({
        ...dto,
        user_id: userId,
      });
    }

    await this.profileRepo.save(profile);
    return {
      success: true,
      message: 'Investicioni profil je uspešno sačuvan.',
      data: profile,
    };
  }
}
