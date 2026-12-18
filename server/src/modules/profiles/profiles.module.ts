import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvestmentProfile } from '../../common/entities/investment-profile.entity';
import { RiskTolerance } from '../../common/entities/risk-tolerances.entity';
import { ExperienceLevel } from '../../common/entities/experience-levels.entity';
import { CreateRiskToleranceController } from './features/createRiskTolerance/create-risk-tolerance.controller';
import { CreateRiskToleranceHandler } from './features/createRiskTolerance/create-risk-tolerance.handler';
import { CreateExperienceLevelHandler } from './features/createExperienceLevel/create-experience-level.handler';
import { CreateExperienceLevelController } from './features/createExperienceLevel/create-experience-levet.controller';
import { GetOptionsHandler } from './features/getOptions/get-options.handler';
import { GetOptionsController } from './features/getOptions/get-options.controller';
import { UpsertInvestmentProfileController } from './features/upsertInvestmentProfile/upsert-investment-profile.controller';
import { UpsertInvestmentProfileHandler } from './features/upsertInvestmentProfile/upsert-investment-profile.handler';
import { GetMyInvestmentProfileHandler } from './features/getMyInvestmentProfile/get-my-investment-profile.handler';
import { GetMyInvestmentProfileController } from './features/getMyInvestmentProfile/get-my-investment-profile.controller';
import { GetInvestmentProfilesCountController } from './features/getInvestmentProfilesCount/get-investment-profile-count.controller';
import { GetInvestmentProfilesCountHandler } from './features/getInvestmentProfilesCount/get-investment-profile-count.handler';
import { DeleteRiskLevelHandler } from './features/deleteRiskToleranceLevel/delete-risk-level.handler';
import { DeleteRiskLevelController } from './features/deleteRiskToleranceLevel/delete-risk-level.controller';
import { DeleteExperienceLevelController } from './features/deleteExperienceLevel/delete-experience-level.controller';
import { DeleteExperienceLevelHandler } from './features/deleteExperienceLevel/delete-experience-level.handler';
import { UpdateRiskToleranceHandler } from './features/updateRiskTolerance/update-risk-tolerance.handler';
import { UpdateRiskToleranceController } from './features/updateRiskTolerance/update-risk-tolerance.controller';
import { UpdateExperienceLevelController } from './features/updateExperienceLevel/update-experience-level.controller';
import { UpdateExperienceLevelHandler } from './features/updateExperienceLevel/update-experience-level.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InvestmentProfile,
      RiskTolerance,
      ExperienceLevel,
    ]),
  ],
  controllers: [
    CreateRiskToleranceController,
    CreateExperienceLevelController,
    GetOptionsController,
    UpsertInvestmentProfileController,
    GetMyInvestmentProfileController,
    GetInvestmentProfilesCountController,
    DeleteRiskLevelController,
    DeleteExperienceLevelController,
    UpdateRiskToleranceController,
    UpdateExperienceLevelController,
  ],
  providers: [
    CreateRiskToleranceHandler,
    CreateExperienceLevelHandler,
    GetOptionsHandler,
    UpsertInvestmentProfileHandler,
    GetMyInvestmentProfileHandler,
    GetInvestmentProfilesCountHandler,
    DeleteRiskLevelHandler,
    DeleteExperienceLevelHandler,
    UpdateRiskToleranceHandler,
    UpdateExperienceLevelHandler,
  ],
  exports: [TypeOrmModule],
})
export class ProfilesModule {}
