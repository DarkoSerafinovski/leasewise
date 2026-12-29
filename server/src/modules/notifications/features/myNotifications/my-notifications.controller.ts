import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { NotificationsService } from '../../notifications.service';

/** Samo sopstvena obaveštenja: korisnik se uzima iz sesije, bez ID-ja. */
@Controller('notifications')
export class MyNotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  findMine(@CurrentUser('userId') userId: string) {
    return this.notifications.findMine(userId);
  }

  @Post('read')
  @HttpCode(HttpStatus.NO_CONTENT)
  markAllRead(@CurrentUser('userId') userId: string): Promise<void> {
    return this.notifications.markAllRead(userId);
  }
}
