import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { Public } from 'src/modules/auth/decorators/public.decorator';
import { RecordPageEventDto } from './record-event.dto';
import { RecordEventHandler } from './record-event.handler';

/** Broji posete. Limit po adresi otežava da neko namerno naduva brojeve. */
@Controller()
@UseGuards(UserThrottlerGuard)
@Throttle({ default: { limit: 30, ttl: 60_000 } })
export class RecordEventController {
  constructor(private readonly events: RecordEventHandler) {}

  @Post('pages/:slug/events')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  recordPage(
    @Param('slug') slug: string,
    @Body() { event }: RecordPageEventDto,
  ): Promise<void> {
    return this.events.recordPage(slug, event);
  }

  @Post('financial-products/:id/view')
  @Roles('individual', 'business')
  @HttpCode(HttpStatus.NO_CONTENT)
  recordOffer(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.events.recordOffer(id);
  }
}
