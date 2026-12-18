import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { Repository } from 'typeorm';

@Injectable()
export class GetInvestmentProfilesCountHandler {
  constructor(
    @InjectRepository(InvestmentProfile)
    private readonly profileRepo: Repository<InvestmentProfile>,
  ) {}

  async execute(): Promise<{ count: number }> {
    const count = await this.profileRepo.count();
    return { count };
  }
}
