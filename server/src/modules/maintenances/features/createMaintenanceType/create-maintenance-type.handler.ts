import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MaintenanceType } from 'src/common/entities/maintenance-type.entity';
import { Repository } from 'typeorm';
import { CreateMaintenanceTypeDto } from './create-maintenance-type.dto';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateMaintenanceTypeHandler {
  constructor(
    @InjectRepository(MaintenanceType)
    private readonly typeRepo: Repository<MaintenanceType>,
  ) {}

  async execute(dto: CreateMaintenanceTypeDto): Promise<MaintenanceType> {
    const existing = await this.typeRepo.findOne({ where: { name: dto.name } });
    if (existing) {
      throw new DomainConflictException(
        `Tip održavanja '${dto.name}' već postoji u šifarniku.`,
      );
    }

    const newType = this.typeRepo.create(dto);
    return await this.typeRepo.save(newType);
  }
}
