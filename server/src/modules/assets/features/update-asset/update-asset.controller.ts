import { Controller, Param, Body, Patch, UseGuards } from '@nestjs/common';
import { UpdateAssetHandler } from './update-asset.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateAssetDto } from './dtos/update-asset.dto';

@Controller('assets')
export class UpdateAssetController {
  constructor(private readonly updateAssetHandler: UpdateAssetHandler) {}

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(
    @Param('id') id: string,
    @Body() updateAssetDto: UpdateAssetDto,
  ) {
    return await this.updateAssetHandler.execute(id, updateAssetDto);
  }
}
