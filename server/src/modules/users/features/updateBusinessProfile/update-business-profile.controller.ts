import { Controller, Patch, Body } from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { UpdateBusinessDto } from './update-business-profile.dto';
import { UpdateBusinessProfileHandler } from './update-business-profile.handler';

@Controller('users')
export class UpdateBusinessProfileController {
  constructor(
    private readonly updateBusinessProfileHandler: UpdateBusinessProfileHandler,
  ) {}

  @Patch('update/business')
  async update(
    @CurrentUser('userId') id: string,
    @Body() dto: UpdateBusinessDto,
  ) {
    return this.updateBusinessProfileHandler.execute(id, dto);
  }
}
