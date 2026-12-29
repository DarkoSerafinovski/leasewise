import { Controller, Param, Body, Patch } from '@nestjs/common';
import { UpdateAssetHandler } from './update-asset.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateAssetDto } from './dtos/update-asset.dto';

@Controller('assets')
export class UpdateAssetController {
  constructor(private readonly updateAssetHandler: UpdateAssetHandler) {}

  @Patch(':id')
  @Roles('admin')
  async update(
    @Param('id') id: string,
    @Body() updateAssetDto: UpdateAssetDto,
  ) {
    return await this.updateAssetHandler.execute(id, updateAssetDto);
  }
}
