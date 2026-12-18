import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class GetInstrumentByTickerHandler {
  constructor(
    @InjectRepository(MarketInstrument)
    private readonly instrumentRepo: Repository<MarketInstrument>,
  ) {}

  async execute(ticker: string) {
    const instrument = await this.instrumentRepo.findOne({
      where: { ticker },
      relations: ['yields'],
    });

    if (!instrument) {
      throw new EntityNotFoundException('Instrument');
    }

    return instrument;
  }
}
