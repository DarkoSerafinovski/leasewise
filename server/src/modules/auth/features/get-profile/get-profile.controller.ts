import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../../decorators/current-user.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';

@Controller('auth')
export class GetProfileController {
  @Get('profile')
  getProfile(@CurrentUser() user: ActiveUserData) {
    return user;
  }
}
