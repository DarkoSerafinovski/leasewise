import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreateAssetHandler } from './create-asset.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateAssetDto } from './dtos/create-asset.dto';

@Controller('assets')
export class CreateAssetController {
  constructor(private readonly createAssetHandler: CreateAssetHandler) {}

  @Post('create')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async createAsset(@Body() dto: CreateAssetDto) {
    return await this.createAssetHandler.execute(dto);
  }
}
