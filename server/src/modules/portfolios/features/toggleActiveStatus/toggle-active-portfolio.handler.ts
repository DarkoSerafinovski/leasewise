import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DataSource, Not } from 'typeorm';

@Injectable()
export class ToggleActivePortfolioHandler {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async execute(id: string, userId: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const portfolio = await queryRunner.manager.findOne(InvestmentPortfolio, {
        where: { id, user_id: userId },
      });

      if (!portfolio) {
        throw new EntityNotFoundException('Investicioni portfolio ');
      }

      portfolio.is_active = !portfolio.is_active;
      await queryRunner.manager.save(portfolio);

      if (portfolio.is_active) {
        await queryRunner.manager.update(
          InvestmentPortfolio,
          { user_id: userId, id: Not(portfolio.id) },
          { is_active: false },
        );
      }

      await queryRunner.commitTransaction();

      return await queryRunner.manager.findOne(InvestmentPortfolio, {
        where: { id },
        relations: ['compositions', 'compositions.instrument'],
      });
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
