import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MaintenanceType } from 'src/common/entities/maintenance-type.entity';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class RemoveMaintenanceTypeHandler {
  constructor(
    @InjectRepository(MaintenanceType)
    private readonly typeRepo: Repository<MaintenanceType>,
  ) {}

  async execute(id: number | string) {
    const maintenanceType = await this.typeRepo.findOne({
      where: { id: id as any },
    });

    if (!maintenanceType) {
      throw new EntityNotFoundException('Tip održavanja', id);
    }

    try {
      await this.typeRepo.remove(maintenanceType);
      return { message: `Tip održavanja sa ID-jem ${id} je uspešno obrisan.` };
    } catch (error: unknown) {
      const err = error as { code?: string };

      if (err.code === '23503') {
        throw new DomainConflictException(
          `Tip održavanja '${maintenanceType.name}' se već koristi u evidenciji održavanja i ne može biti obrisan.`,
        );
      }
      throw error;
    }
  }
}
