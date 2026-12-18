import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateIndividualDto } from './update-individual-profile.dto';
import { IndividualProfile } from '../../../../common/entities/individual-profile.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class UpdateIndividualProfileHandler {
  constructor(
    @InjectRepository(IndividualProfile)
    private readonly individualRepo: Repository<IndividualProfile>,
  ) {}

  async execute(userId: string, dto: UpdateIndividualDto) {
    const profile = await this.individualRepo.findOne({
      where: { user: { id: userId } },
    });

    if (!profile) {
      throw new EntityNotFoundException('Individualni profil');
    }

    Object.assign(profile, dto);

    return await this.individualRepo.save(profile);
  }
}
