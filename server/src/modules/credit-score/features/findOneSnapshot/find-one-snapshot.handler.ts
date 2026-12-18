import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditSnapshot } from 'src/common/entities/credit-snapshot.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class FindOneSnapshotHandler {
  constructor(
    @InjectRepository(CreditSnapshot)
    private readonly snapshotRepo: Repository<CreditSnapshot>,
  ) {}

  async execute(id: string): Promise<CreditSnapshot> {
    const snapshot = await this.snapshotRepo.findOne({
      where: { id },
      relations: ['user', 'product', 'score_category'],
    });

    if (!snapshot) {
      throw new EntityNotFoundException('Snapshot', id);
    }

    return snapshot;
  }
}
