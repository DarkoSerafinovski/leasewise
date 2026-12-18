import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Not } from 'typeorm';
import { InvestmentPortfolio } from '../../../../common/entities/investment-portfolio.entity';
import { PortfolioComposition } from '../../../../common/entities/portfolio-composition.entity';
import { CreateInvestmentPortfolioDto } from './dtos/create-investment-portfolio.dto';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class CreatePortfolioHandler {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async execute(userId: string, dto: CreateInvestmentPortfolioDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const totalAllocation = dto.compositions.reduce(
        (sum: number, item: { allocation_pct: number | string }) =>
          sum + Number(item.allocation_pct),
        0,
      );

      if (Math.abs(totalAllocation - 100) > 0.01) {
        throw new BusinessValidationException(
          `Ukupna alokacija mora biti 100%. Trenutno je: ${totalAllocation}%`,
        );
      }

      const portfolio = queryRunner.manager.create(InvestmentPortfolio, {
        name: dto.name,
        is_active: dto.is_active || false,
        user_id: userId,
      });
      const savedPortfolio = await queryRunner.manager.save(portfolio);

      const compositionEntities = dto.compositions.map((comp) =>
        queryRunner.manager.create(PortfolioComposition, {
          portfolio_id: savedPortfolio.id,
          instrument_id: comp.instrument_id,
          allocation_pct: comp.allocation_pct,
        }),
      );
      await queryRunner.manager.save(compositionEntities);

      if (savedPortfolio.is_active) {
        await queryRunner.manager.update(
          InvestmentPortfolio,
          { user_id: userId, id: Not(savedPortfolio.id) },
          { is_active: false },
        );
      }

      await queryRunner.commitTransaction();

      // Pozivamo helper ili vraćamo entitet (ovde možeš pozvati internu metodu ili naći preko repo-a)
      return await queryRunner.manager.findOne(InvestmentPortfolio, {
        where: { id: savedPortfolio.id },
        relations: ['compositions'],
      });
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
