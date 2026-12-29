import { Controller, Get } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { GetInvestmentProfilesCountHandler } from './get-investment-profile-count.handler';

@Controller('investment-profiles')
export class GetInvestmentProfilesCountController {
  constructor(
    private readonly getInvestmentProfilesCountHandler: GetInvestmentProfilesCountHandler,
  ) {}

  @Get('count')
  @Roles('admin')
  async getCount() {
    return this.getInvestmentProfilesCountHandler.execute();
  }
}
