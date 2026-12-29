import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CreateFullInstrumentDto } from '../createFullInstrument/create-full-instrument.dto';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class UpdateInstrumentHandler {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async execute(id: string, dto: Partial<CreateFullInstrumentDto>) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const instrument = await queryRunner.manager.findOne(MarketInstrument, {
        where: { id },
        relations: ['yields'],
      });

      if (!instrument) {
        throw new EntityNotFoundException('Instrument ');
      }

      const {
        avg_yield_5y,
        avg_yield_10y,
        avg_yield_20y,
        standard_deviation,
        worst_year_drawdown,
        ...instrumentData
      } = dto;

      const yieldUpdate = JSON.parse(
        JSON.stringify({
          avg_yield_5y,
          avg_yield_10y,
          avg_yield_20y,
          standard_deviation,
          worst_year_drawdown,
        }),
        // JSON krug izbacuje `undefined` polja; tip ostaje isti kao kod entiteta.
      ) as Partial<NonNullable<typeof instrument.yields>>;

      Object.assign(instrument, instrumentData);

      if (instrument.yields && Object.keys(yieldUpdate).length > 0) {
        Object.assign(instrument.yields, yieldUpdate);
        instrument.yields.last_updated = new Date();
      }

      await queryRunner.manager.save(instrument);

      await queryRunner.commitTransaction();
      return instrument;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
