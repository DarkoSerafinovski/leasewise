import { describeError } from 'src/common/logging/describe-error';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateIndividualProfileDto } from './register-individual.dto';
import { CreateUserDto } from '../../dto/create-user.dto';
import { NewGoogleUser, toUserRow } from '../../new-user';
import { IndividualProfile } from 'src/common/entities/individual-profile.entity';
import { User } from 'src/common/entities/user.entity';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

import { AccountTokenPurpose } from 'src/common/entities/account-token.entity';
import { AccountLinksService } from 'src/modules/account-links/account-links.service';

@Injectable()
export class RegisterIndividualHandler {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(IndividualProfile)
    private readonly individualRepo: Repository<IndividualProfile>,
    private readonly dataSource: DataSource,
    private readonly accountLinks: AccountLinksService,
  ) {}

  async execute(
    userData: CreateUserDto | NewGoogleUser,
    profileData: CreateIndividualProfileDto,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = this.userRepo.create(await toUserRow(userData));
      const savedUser = await queryRunner.manager.save<User>(user);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password_hash, ...userWithoutPassword } = savedUser;

      if (profileData.employment_status === 'unemployed') {
        profileData.employment_start_date = undefined as any;
        profileData.is_permanently_employed = false;
      }

      const profile = this.individualRepo.create({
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

      const dbError = err as { code?: string; detail?: string };

      // Obrada Postgres jedinstvenog ključa (Unique constraint violation - kod 23505)
      if (dbError.code === '23505') {
        const detail = dbError.detail || '';

        if (detail.includes('email')) {
          throw new DomainConflictException(
            'Korisnik sa unetim email-om već postoji.',
          );
        }

        throw new DomainConflictException('Podatak već postoji u sistemu.');
      }

      Logger.error(
        `Registracija fizičkog lica nije uspela: ${describeError(err)}`,
        'RegisterIndividualHandler',
      );
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
