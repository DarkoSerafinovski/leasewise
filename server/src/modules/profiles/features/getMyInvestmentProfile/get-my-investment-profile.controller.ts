import { Controller, Get } from '@nestjs/common';
import { GetMyInvestmentProfileHandler } from './get-my-investment-profile.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('investment-profiles')
export class GetMyInvestmentProfileController {
  constructor(
    private readonly getMyInvestmentProfileHandler: GetMyInvestmentProfileHandler,
  ) {}

  @Get('my')
  async getMyProfile(@CurrentUser('userId') userId: string) {
    return this.getMyInvestmentProfileHandler.execute(userId);
  }
}
