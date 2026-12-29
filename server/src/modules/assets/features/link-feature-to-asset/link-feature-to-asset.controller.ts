import { Controller, Post, Body } from '@nestjs/common';
import { LinkFeatureToAssetHandler } from './link-feature-to-asset.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { LinkFeatureDto } from './link-feature-to-asset.dto';

@Controller('assets')
export class LinkFeatureToAssetController {
  constructor(private readonly linkFeatureHandler: LinkFeatureToAssetHandler) {}

  @Post('link-feature')
  @Roles('admin')
  async linkFeature(@Body() dto: LinkFeatureDto) {
    return await this.linkFeatureHandler.execute(dto);
  }
}
