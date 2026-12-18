import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class FindOnePortfolioHandler {
  constructor(
    @InjectRepository(InvestmentPortfolio)
    private readonly portfolioRepo: Repository<InvestmentPortfolio>,
  ) {}

  async execute(id: string) {
    const portfolio = await this.portfolioRepo.findOne({
      where: { id },
      relations: ['compositions', 'compositions.instrument'],
    });

    if (!portfolio) {
      throw new EntityNotFoundException('Investicioni portfolio ');
    }

    return portfolio;
  }
}
