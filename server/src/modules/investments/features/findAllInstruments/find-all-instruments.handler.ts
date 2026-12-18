import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllInstrumentsHandler {
  constructor(
    @InjectRepository(MarketInstrument)
    private readonly instrumentRepo: Repository<MarketInstrument>,
  ) {}

  async execute() {
    return await this.instrumentRepo.find({
      relations: ['yields'],
      order: {
        ticker: 'ASC',
      },
    });
  }
}
