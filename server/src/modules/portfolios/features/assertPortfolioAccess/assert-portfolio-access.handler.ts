import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { assertOwnerOrAdmin } from 'src/common/auth/ownership';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

/**
 * Ownership check for any route that receives a portfolioId (simulations,
 * return projection). Throws 404 if missing, 403 if it belongs to someone else.
 */
@Injectable()
export class AssertPortfolioAccessHandler {
  constructor(
    @InjectRepository(InvestmentPortfolio)
    private readonly portfolioRepo: Repository<InvestmentPortfolio>,
  ) {}

  async execute(portfolioId: string, user: ActiveUserData): Promise<void> {
    const portfolio = await this.portfolioRepo.findOne({
      where: { id: portfolioId },
      select: { id: true, user_id: true },
    });

    if (!portfolio) {
      throw new EntityNotFoundException('Investicioni portfolio', portfolioId);
    }

    assertOwnerOrAdmin(user, portfolio.user_id);
  }
}
