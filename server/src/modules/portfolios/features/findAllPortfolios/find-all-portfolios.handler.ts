import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InvestmentPortfolio } from '../../../../common/entities/investment-portfolio.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllPortfoliosHandler {
  constructor(
    @InjectRepository(InvestmentPortfolio)
    private readonly portfolioRepo: Repository<InvestmentPortfolio>,
  ) {}

  async execute(userId: string) {
    return await this.portfolioRepo.find({
      where: { user_id: userId },
      relations: ['compositions', 'compositions.instrument'],
      order: { is_active: 'DESC', name: 'ASC' },
    });
  }
}
