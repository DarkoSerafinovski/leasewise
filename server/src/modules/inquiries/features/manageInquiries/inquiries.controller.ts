import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { assertOwnerOrAdmin } from 'src/common/auth/ownership';
import { Roles } from 'src/common/decorators/roles.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { CreateInquiryDto, InquiryTermsDto } from './inquiry.dto';
import { ManageInquiriesHandler } from './manage-inquiries.handler';

/** „Moji upiti“: kupac šalje svoje podatke jednoj kući, uz saglasnost. */
@Controller('inquiries')
@Roles('individual', 'business')
export class InquiriesController {
  constructor(private readonly handler: ManageInquiriesHandler) {}

  @Get()
  findMine(@CurrentUser('userId') userId: string) {
    return this.handler.findMine(userId);
  }

  /** Kuće koje primaju upite. */
  @Get('providers')
  findProviders() {
    return this.handler.findReceivingProviderIds();
  }

  /** Tačno ono što bi kuća dobila. Ništa se ne čuva i ne šalje. */
  @Get('preview')
  preview(
    @Query() terms: InquiryTermsDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.handler.preview(userId, terms);
  }

  @Post()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  create(@Body() dto: CreateInquiryDto, @CurrentUser('userId') userId: string) {
    return this.handler.create(userId, dto);
  }

  @Post(':id/withdraw')
  @HttpCode(HttpStatus.NO_CONTENT)
  async withdraw(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ActiveUserData,
  ): Promise<void> {
    const inquiry = await this.handler.findOneOrFail(id);
    assertOwnerOrAdmin(user, inquiry.user_id);
    await this.handler.withdraw(inquiry);
  }
}
