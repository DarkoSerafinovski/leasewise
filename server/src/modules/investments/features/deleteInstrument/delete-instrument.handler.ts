import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class DeleteInstrumentHandler {
  constructor(
    @InjectRepository(MarketInstrument)
    private readonly instrumentRepo: Repository<MarketInstrument>,
  ) {}

  async execute(id: string) {
    const result = await this.instrumentRepo.delete(id);

    if (result.affected === 0) {
      throw new EntityNotFoundException('Instrument ');
    }

    return {
      success: true,
      message: 'Instrument je uspešno obrisan sa svim povezanim podacima.',
    };
  }
}
