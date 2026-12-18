import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditSnapshot } from 'src/common/entities/credit-snapshot.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class RemoveSnapshotHandler {
  constructor(
    @InjectRepository(CreditSnapshot)
    private readonly snapshotRepo: Repository<CreditSnapshot>,
  ) {}

  async execute(id: string): Promise<{ message: string }> {
    const snapshot = await this.snapshotRepo.findOne({ where: { id } });

    if (!snapshot) {
      throw new EntityNotFoundException('Snapshot', id);
    }

    await this.snapshotRepo.remove(snapshot);
    return { message: 'Zapis o kreditnoj proveri je uspešno obrisan.' };
  }
}
