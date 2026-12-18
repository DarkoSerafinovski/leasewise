import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetAssetFinancialProfileHandler } from './get-asset-financial-profile.handler';

@Controller('maintenances')
export class GetAssetFinancialProfileController {
  constructor(
    private readonly getAssetFinancialProfileHandler: GetAssetFinancialProfileHandler,
  ) {}

  @Get('profile/:assetId')
  async getProfile(@Param('assetId', ParseUUIDPipe) assetId: string) {
    return this.getAssetFinancialProfileHandler.execute(assetId);
  }
}
