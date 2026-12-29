import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { Public } from '../../decorators/public.decorator';
import { LOGIN_RATE_LIMIT } from '../login/login.controller';
import { ConfirmEmailDto } from './confirm-email.dto';
import { ConfirmEmailHandler } from './confirm-email.handler';

@Controller('auth')
export class ConfirmEmailController {
  constructor(private readonly handler: ConfirmEmailHandler) {}

  /** Javna, jer se link često otvara na drugom uređaju. */
  @Public()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: LOGIN_RATE_LIMIT })
  @Post('confirm-email')
  @HttpCode(HttpStatus.OK)
  confirmEmail(@Body() dto: ConfirmEmailDto) {
    return this.handler.execute(dto);
  }
}
