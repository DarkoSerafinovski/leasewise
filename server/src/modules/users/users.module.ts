import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountLinksModule } from '../account-links/account-links.module';
import { SessionsModule } from '../sessions/sessions.module';
import { RegisterAdminController } from './features/registeradmin/register-admin.controller';
import { RegisterAdminHandler } from './features/registeradmin/register-admin.handler';
import { RegisterIndividualHandler } from './features/registerIndividual/register-individual.handler';
import { RegisterIndividualController } from './features/registerIndividual/register-individual.controller';
import { RegisterBusinessController } from './features/registerBusiness/register-business.controller';
import { RegisterBusinessHandler } from './features/registerBusiness/register-business.handler';
import { FindOneByEmailHandler } from './features/findOneByEmail/find-one-by-email.handler';
import { GetUserByIdHandler } from './features/getUserById/get-user-by-id.handler';
import { GetUserByIdController } from './features/getUserById/get-user-by-id.controller';
import { GetMeController } from './features/getMe/get-me.controller';
import { FindAllUsersController } from './features/findAllUsers/find-all-users.controller';
import { FindAllUsersHandler } from './features/findAllUsers/find-all-users.handler';
import { ToggleStatusController } from './features/toggleUserStatus/toggle-user-status.controller';
import { ToggleStatusHandler } from './features/toggleUserStatus/toggle-user-status.handler';
import { UpdateIndividualProfileController } from './features/updateIndividualProfile/update-individual-profile.controller';
import { UpdateIndividualProfileHandler } from './features/updateIndividualProfile/update-individual-profile.handler';
import { UpdateBusinessProfileController } from './features/updateBusinessProfile/update-business-profile.controller';
import { UpdateBusinessProfileHandler } from './features/updateBusinessProfile/update-business-profile.handler';
import { User } from 'src/common/entities/user.entity';
import { IndividualProfile } from 'src/common/entities/individual-profile.entity';
import { BusinessProfile } from 'src/common/entities/business-profile.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, IndividualProfile, BusinessProfile]),
    AccountLinksModule,
    SessionsModule,
  ],
  controllers: [
    RegisterAdminController,
    RegisterIndividualController,
    RegisterBusinessController,
    GetUserByIdController,
    GetMeController,
    FindAllUsersController,
    ToggleStatusController,
    UpdateIndividualProfileController,
    UpdateBusinessProfileController,
  ],
  providers: [
    RegisterAdminHandler,
    RegisterIndividualHandler,
    RegisterBusinessHandler,
    FindOneByEmailHandler,
    GetUserByIdHandler,
    FindAllUsersHandler,
    ToggleStatusHandler,
    UpdateIndividualProfileHandler,
    UpdateBusinessProfileHandler,
  ],
  exports: [
    TypeOrmModule,
    FindOneByEmailHandler,
    GetUserByIdHandler,
    RegisterIndividualHandler,
    RegisterBusinessHandler,
  ],
})
export class UsersModule {}
