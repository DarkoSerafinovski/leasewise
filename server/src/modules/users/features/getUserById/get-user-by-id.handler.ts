import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../../../common/entities/user.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class GetUserByIdHandler {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async execute(id: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: [
        'businessProfile',
        'individualProfile',
        'documents',
        'documents.type',
        'investmentProfile',
        'investmentProfile.risk_tolerance',
        'investmentProfile.experience_level',
      ],
    });

    if (!user) {
      throw new EntityNotFoundException('Korisnik', id);
    }

    return user;
  }
}
