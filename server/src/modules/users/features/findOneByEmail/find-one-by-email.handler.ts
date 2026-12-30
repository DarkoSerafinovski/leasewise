import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../../../common/entities/user.entity';

@Injectable()
export class FindOneByEmailHandler {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async execute(email: string): Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .select([
        'user.id',
        'user.email',
        'user.password_hash',
        'user.role',
        'user.isActive',
      ])
      .leftJoin('user.individualProfile', 'individualProfile')
      .addSelect([
        'individualProfile.first_name',
        'individualProfile.last_name',
      ])
      .leftJoin('user.businessProfile', 'businessProfile')
      .addSelect(['businessProfile.company_name'])
      .leftJoin('user.provider', 'provider')
      .addSelect(['provider.id', 'provider.name'])
      .leftJoin('user.salonPage', 'salonPage')
      .addSelect(['salonPage.id', 'salonPage.salon_name'])
      .where('user.email = :email', { email })
      .getOne();
  }
}
