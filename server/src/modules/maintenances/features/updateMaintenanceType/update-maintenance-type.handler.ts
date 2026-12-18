import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MaintenanceType } from 'src/common/entities/maintenance-type.entity';
import { Repository } from 'typeorm';
import { UpdateMaintenanceTypeDto } from './update-maintenance-type.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class UpdateMaintenanceTypeHandler {
  constructor(
    @InjectRepository(MaintenanceType)
    private readonly typeRepo: Repository<MaintenanceType>,
  ) {}

  async execute(
    id: number | string,
    dto: UpdateMaintenanceTypeDto,
  ): Promise<MaintenanceType> {
    const maintenanceType = await this.typeRepo.findOne({
      where: { id: id as any },
    });

    if (!maintenanceType) {
      throw new EntityNotFoundException('Tip održavanja', id);
    }

    if (dto.name && dto.name !== maintenanceType.name) {
      const existing = await this.typeRepo.findOne({
        where: { name: dto.name },
      });
      if (existing) {
        throw new DomainConflictException(
          `Tip održavanja '${dto.name}' već postoji u šifarniku.`,
        );
      }
    }

    Object.assign(maintenanceType, dto);
    return await this.typeRepo.save(maintenanceType);
  }
}
