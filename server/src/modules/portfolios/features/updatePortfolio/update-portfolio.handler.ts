import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CreateInvestmentPortfolioDto } from '../createPortfolio/dtos/create-investment-portfolio.dto';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import { PortfolioComposition } from 'src/common/entities/portfolio-composition.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class UpdatePortfolioHandler {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async execute(
    id: string,
    userId: string,
    dto: Partial<CreateInvestmentPortfolioDto>,
  ) {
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

      if (dto.compositions) {
        const totalPct = dto.compositions.reduce(
          (sum: number, item: { allocation_pct: number | string }) =>
            sum + Number(item.allocation_pct),
          0,
        );

        if (Math.abs(totalPct - 100) > 0.01) {
          throw new BusinessValidationException(
            `Suma alokacija mora biti 100%. Trenutno je: ${totalPct}%`,
          );
        }

        await queryRunner.manager.delete(PortfolioComposition, {
          portfolio_id: id,
        });

        const newCompositions = dto.compositions.map((c) => ({
          portfolio_id: id,
          instrument_id: c.instrument_id,
          allocation_pct: c.allocation_pct,
        }));

        if (newCompositions.length > 0) {
          await queryRunner.manager.insert(
            PortfolioComposition,
            newCompositions,
          );
        }
      }

      if (dto.name) {
        portfolio.name = dto.name;
      }

      await queryRunner.manager.save(portfolio);
      await queryRunner.commitTransaction();

      // Vraćamo ažurirani portfolio sa relacijama putem queryRunner-a ili repo-a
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
