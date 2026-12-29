import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketCorrelation } from '../../../../common/entities/market-correlations.entity';
import { Repository } from 'typeorm';

/** Redosled po koeficijentu; bez njega su prve poslednje ažurirane. */
export enum CorrelationSort {
  HIGHEST = 'highest',
  LOWEST = 'lowest',
}

@Injectable()
export class FindAllCorrelationsHandler {
  constructor(
    @InjectRepository(MarketCorrelation)
    private readonly correlationRepo: Repository<MarketCorrelation>,
  ) {}

  /** Dva instrumenta daju tačno jedan par, bez obzira na redosled izbora. */
  async execute(
    page: number = 1,
    limit: number = 10,
    instrumentId?: string,
    otherInstrumentId?: string,
    sort?: CorrelationSort,
  ) {
    const [first, second] = [instrumentId, otherInstrumentId].filter(Boolean);

    const [data, total] = await this.correlationRepo.findAndCount({
      relations: ['instrument_a', 'instrument_b'],
      select: {
        id: true,
        correlation_coefficient: true,
        last_calculated: true,
        instrument_a: { id: true, ticker: true, name: true },
        instrument_b: { id: true, ticker: true, name: true },
      },
      where: first
        ? [
            { instrument_a_id: first, instrument_b_id: second },
            { instrument_b_id: first, instrument_a_id: second },
          ]
        : {},
      take: limit,
      skip: (page - 1) * limit,
      // Tickeri i id čine redosled jednoznačnim i kada su korelacije upisane u
      // istom trenutku; inače bi se isti red pojavio na više strana.
      order: {
        ...(sort
          ? {
              correlation_coefficient:
                sort === CorrelationSort.HIGHEST ? 'DESC' : 'ASC',
            }
          : { last_calculated: 'DESC' }),
        instrument_a: { ticker: 'ASC' },
        instrument_b: { ticker: 'ASC' },
        id: 'ASC',
      },
    });

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }
}
