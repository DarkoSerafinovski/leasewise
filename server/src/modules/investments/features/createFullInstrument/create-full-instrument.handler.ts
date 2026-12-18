import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CreateFullInstrumentDto } from './create-full-instrument.dto';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { InstrumentYield } from 'src/common/entities/instrument-yield.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class CreateFullInstrumentHandler {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async execute(dto: CreateFullInstrumentDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existing = await queryRunner.manager.findOne(MarketInstrument, {
        where: { ticker: dto.ticker },
      });
      if (existing) {
        throw new BusinessValidationException(
          'Instrument sa tim tickerom već postoji.',
        );
      }

      const instrument = queryRunner.manager.create(MarketInstrument, {
        ticker: dto.ticker,
        name: dto.name,
        asset_class: dto.asset_class,
        expense_ratio_pct: dto.expense_ratio_pct,
      });
      const savedInstrument = await queryRunner.manager.save(instrument);

      const yields = queryRunner.manager.create(InstrumentYield, {
        instrument_id: savedInstrument.id,
        avg_yield_5y: dto.avg_yield_5y,
        avg_yield_10y: dto.avg_yield_10y,
        avg_yield_20y: dto.avg_yield_20y,
        standard_deviation: dto.standard_deviation,
        worst_year_drawdown: dto.worst_year_drawdown,
      });
      await queryRunner.manager.save(yields);

      await queryRunner.commitTransaction();

      // Vraćamo sačuvani instrument uz relaciju prinosa ukoliko je potrebno
      return await queryRunner.manager.findOne(MarketInstrument, {
        where: { id: savedInstrument.id },
        relations: ['yields'],
      });
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
