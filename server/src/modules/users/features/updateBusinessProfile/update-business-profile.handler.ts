import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateBusinessDto } from './update-business-profile.dto';
import { BusinessProfile } from 'src/common/entities/business-profile.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class UpdateBusinessProfileHandler {
  constructor(
    @InjectRepository(BusinessProfile)
    private readonly businessRepo: Repository<BusinessProfile>,
  ) {}

  async execute(userId: string, dto: UpdateBusinessDto) {
    const profile = await this.businessRepo.findOne({
      where: { user: { id: userId } },
    });

    if (!profile) {
      throw new EntityNotFoundException('Biznis profil');
    }

    Object.assign(profile, dto);

    return await this.businessRepo.save(profile);
  }
}
