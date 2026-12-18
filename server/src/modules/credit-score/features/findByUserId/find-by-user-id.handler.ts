import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditSnapshot } from 'src/common/entities/credit-snapshot.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindByUserIdHandler {
  constructor(
    @InjectRepository(CreditSnapshot)
    private readonly snapshotRepo: Repository<CreditSnapshot>,
  ) {}

  async execute(userId: string): Promise<CreditSnapshot[]> {
    return await this.snapshotRepo.find({
      where: { user_id: userId },
      relations: ['product', 'score_category'],
      order: { created_at: 'DESC' },
    });
  }
}
