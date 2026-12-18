import { Controller, Patch, Body } from '@nestjs/common';
import { UpdateIndividualProfileHandler } from './update-individual-profile.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { UpdateIndividualDto } from './update-individual-profile.dto';

@Controller('users')
export class UpdateIndividualProfileController {
  constructor(
    private readonly updateIndividualProfileHandler: UpdateIndividualProfileHandler,
  ) {}

  @Patch('update/individual')
  async update(
    @CurrentUser('userId') id: string,
    @Body() dto: UpdateIndividualDto,
  ) {
    return this.updateIndividualProfileHandler.execute(id, dto);
  }
}
