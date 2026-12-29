import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { LOGIN_RATE_LIMIT } from '../login/login.controller';
import { ResendConfirmationHandler } from './resend-confirmation.handler';

@Controller('auth')
export class ResendConfirmationController {
  constructor(private readonly handler: ResendConfirmationHandler) {}

  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: LOGIN_RATE_LIMIT })
  @Post('resend-confirmation')
  @HttpCode(HttpStatus.OK)
  resend(@CurrentUser('userId') userId: string) {
    return this.handler.execute(userId);
  }
}
