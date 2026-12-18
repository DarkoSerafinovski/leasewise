import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class DeletePortfolioHandler {
  constructor(
    @InjectRepository(InvestmentPortfolio)
    private readonly portfolioRepo: Repository<InvestmentPortfolio>,
  ) {}

  async execute(id: string, userId: string) {
    const portfolio = await this.portfolioRepo.findOne({
      where: { id, user_id: userId },
    });

    if (!portfolio) {
      throw new EntityNotFoundException('Investicioni portfolio ');
    }

    await this.portfolioRepo.remove(portfolio);
    return { success: true, message: 'Portfolio uspešno obrisan.' };
  }
}
