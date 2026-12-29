import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';
import { toRiskProfileView } from '../../risk-profile-view';

@Injectable()
export class GetMyInvestmentProfileHandler {
  constructor(
    @InjectRepository(InvestmentProfile)
    private readonly profileRepo: Repository<InvestmentProfile>,
  ) {}

  async execute(userId: string) {
    const profile = await this.profileRepo.findOne({
      where: { user_id: userId },
      relations: ['risk_tolerance', 'experience_level'],
    });

    if (!profile) {
      throw new EntityNotFoundException('Investicioni profil');
    }

    return toRiskProfileView(profile);
  }
}
