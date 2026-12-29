import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from '../../../../common/entities/user.entity';
import { BusinessProfile } from '../../../../common/entities/business-profile.entity';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { CreateUserDto } from '../../dto/create-user.dto';
import { NewGoogleUser, toUserRow } from '../../new-user';
import { CreateBusinessProfileDto } from './register-business.dto';

import { AccountTokenPurpose } from 'src/common/entities/account-token.entity';
import { AccountLinksService } from 'src/modules/account-links/account-links.service';

@Injectable()
export class RegisterBusinessHandler {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(BusinessProfile)
    private readonly businessRepo: Repository<BusinessProfile>,
    private readonly dataSource: DataSource,
    private readonly accountLinks: AccountLinksService,
  ) {}

  async execute(
    userData: CreateUserDto | NewGoogleUser,
    profileData: CreateBusinessProfileDto,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = this.userRepo.create(await toUserRow(userData));
      const savedUser = await queryRunner.manager.save<User>(user);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password_hash, ...userWithoutPassword } = savedUser;

      const profile = this.businessRepo.create({
        ...profileData,
        user_id: savedUser.id,
      });
      await queryRunner.manager.save(profile);

      await queryRunner.commitTransaction();
      if (!savedUser.email_confirmed_at) {
        this.accountLinks.sendInBackground(
          AccountTokenPurpose.EMAIL_CONFIRMATION,
          savedUser,
        );
      }
      return {
        ...userWithoutPassword,
        profile,
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();

      const { code, detail = '' } = err as { code?: string; detail?: string };
      if (code === '23505') {
        const field = detail.includes('email')
          ? 'unetim email-om'
          : detail.includes('pib')
            ? 'unetim PIB-om'
            : 'unetim matičnim brojem';
        throw new DomainConflictException(`Korisnik sa ${field} već postoji.`);
      }
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
