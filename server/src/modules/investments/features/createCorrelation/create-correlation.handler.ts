import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { Repository } from 'typeorm';
import { CreateCorrelationDto } from './create-correlation.dto';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class CreateCorrelationHandler {
  constructor(
    @InjectRepository(MarketCorrelation)
    private readonly correlationRepo: Repository<MarketCorrelation>,
  ) {}

  async execute(dto: CreateCorrelationDto) {
    if (dto.instrument_a_id === dto.instrument_b_id) {
      throw new BusinessValidationException(
        'Ne možete kreirati korelaciju instrumenta sa samim sobom.',
      );
    }

    const existing = await this.correlationRepo.findOne({
      where: [
        {
          instrument_a_id: dto.instrument_a_id,
          instrument_b_id: dto.instrument_b_id,
        },
        {
          instrument_a_id: dto.instrument_b_id,
          instrument_b_id: dto.instrument_a_id,
        },
      ],
    });

    if (existing) {
      throw new BusinessValidationException(
        'Korelacija između ova dva instrumenta već postoji. Koristite Update.',
      );
    }

    const correlation = this.correlationRepo.create(dto);
    return await this.correlationRepo.save(correlation);
  }
}
