import { Controller, Get, UseGuards } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { GetInvestmentProfilesCountHandler } from './get-investment-profile-count.handler';

@Controller('investment-profiles')
export class GetInvestmentProfilesCountController {
  constructor(
    private readonly getInvestmentProfilesCountHandler: GetInvestmentProfilesCountHandler,
  ) {}

  @Get('count')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async getCount() {
    return this.getInvestmentProfilesCountHandler.execute();
  }
}
