import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MaintenanceType } from 'src/common/entities/maintenance-type.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllMaintenanceTypesHandler {
  constructor(
    @InjectRepository(MaintenanceType)
    private readonly typeRepo: Repository<MaintenanceType>,
  ) {}

  async execute(
    targetType?: 'vehicle' | 'property',
  ): Promise<MaintenanceType[]> {
    if (!targetType) {
      return await this.typeRepo.find({ order: { name: 'ASC' } });
    }

    return await this.typeRepo.find({
      where: [{ target_type: targetType }, { target_type: 'general' }],
      order: { name: 'ASC' },
    });
  }
}
