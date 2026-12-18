import { Controller, Body, Post } from '@nestjs/common';
import { UpsertInvestmentProfileHandler } from './upsert-investment-profile.handler';
import { UpsertInvestmentProfileDto } from './upsert-investment-profile.dto';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('investment-profiles')
export class UpsertInvestmentProfileController {
  constructor(
    private readonly upsertInvestmentProfileHandler: UpsertInvestmentProfileHandler,
  ) {}

  @Post()
  async upsert(
    @CurrentUser('userId') userId: string,
    @Body() dto: UpsertInvestmentProfileDto,
  ) {
    return this.upsertInvestmentProfileHandler.execute(userId, dto);
  }
}
