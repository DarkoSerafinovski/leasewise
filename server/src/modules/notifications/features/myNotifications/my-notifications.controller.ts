import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { NotificationsService } from '../../notifications.service';
import { MarkReadDto } from './mark-read.dto';

/** Samo sopstvena obaveštenja: korisnik se uzima iz sesije, bez ID-ja. */
@Controller('notifications')
export class MyNotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  findMine(@CurrentUser('userId') userId: string) {
    return this.notifications.findMine(userId);
  }

  @Post('read')
  @HttpCode(HttpStatus.OK)
  markRead(
    @CurrentUser('userId') userId: string,
    @Body() { scope }: MarkReadDto,
  ) {
    return this.notifications.markRead(userId, scope);
  }
}
