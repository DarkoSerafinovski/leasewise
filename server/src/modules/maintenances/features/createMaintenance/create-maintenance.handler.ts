import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AssetMaintenance } from 'src/common/entities/asset-maintenance.entity';
import { MaintenanceType } from 'src/common/entities/maintenance-type.entity';
import { GetAssetDetailsHandler } from 'src/modules/assets/features/get-asset-details/get-asset-details.handler';
import { Repository } from 'typeorm';
import { CreateAssetMaintenanceDto } from './create-asset-maintenance.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class CreateMaintenanceHandler {
  constructor(
    @InjectRepository(AssetMaintenance)
    private readonly maintenanceRepo: Repository<AssetMaintenance>,
    @InjectRepository(MaintenanceType)
    private readonly typeRepo: Repository<MaintenanceType>,
    private readonly getAssetDetailsHandler: GetAssetDetailsHandler,
  ) {}

  async execute(dto: CreateAssetMaintenanceDto): Promise<AssetMaintenance> {
    await this.getAssetDetailsHandler.execute(dto.asset_id);

    const type = await this.typeRepo.findOne({
      where: { id: dto.maintenance_type_id },
    });
    if (!type) {
      throw new EntityNotFoundException(
        'Tip održavanja',
        dto.maintenance_type_id,
      );
    }

    const maintenance = this.maintenanceRepo.create(dto);
    return await this.maintenanceRepo.save(maintenance);
  }
}
