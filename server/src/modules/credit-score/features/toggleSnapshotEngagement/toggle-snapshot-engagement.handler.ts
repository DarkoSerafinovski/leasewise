import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditSnapshot } from 'src/common/entities/credit-snapshot.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class ToggleSnapshotEngagementHandler {
  constructor(
    @InjectRepository(CreditSnapshot)
    private readonly snapshotRepo: Repository<CreditSnapshot>,
  ) {}

  async execute(
    snapshotId: string,
    isActive: boolean,
  ): Promise<CreditSnapshot> {
    const snapshot = await this.snapshotRepo.findOneBy({ id: snapshotId });
    if (!snapshot) {
      throw new EntityNotFoundException('Snapshot', snapshotId);
    }

    snapshot.is_active_engagement = isActive;
    return await this.snapshotRepo.save(snapshot);
  }
}
