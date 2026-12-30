import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { describeError } from 'src/common/logging/describe-error';
import {
  fetchEuribor,
  getEcbSeries,
  getLastFullMonth,
  isNewer,
} from './ecb-euribor';

/** Osvežava EURIBOR stope sa ECB-a. Greška jedne stope ne zaustavlja ostale. */
@Injectable()
export class SyncEuriborHandler {
  private readonly logger = new Logger(SyncEuriborHandler.name);

  constructor(
    @InjectRepository(IndexRate)
    private readonly indexRateRepo: Repository<IndexRate>,
  ) {}

  /** Vraća koliko je stopa promenjeno. */
  async execute(now = new Date()): Promise<number> {
    const lastFullMonth = getLastFullMonth(now);
    let updated = 0;
    for (const rate of await this.indexRateRepo.find()) {
      const series = getEcbSeries(rate.name);
      if (!series || !isNewer(rate, lastFullMonth)) continue;
      try {
        const { period, value } = await fetchEuribor(series);
        // Prosek za prošli mesec možda još nije objavljen.
        if (!isNewer(rate, period)) continue;
        await this.indexRateRepo.update(
          { id: rate.id },
          { current_value: value, source_period: period },
        );
        updated++;
        this.logger.log(`${rate.name}: ${value}% (prosek za ${period})`);
      } catch (error) {
        this.logger.warn(`${rate.name} nije osvežen: ${describeError(error)}`);
      }
    }
    return updated;
  }
}
