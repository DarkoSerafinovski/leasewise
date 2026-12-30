import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { ManageOffersHandler } from './manage-offers.handler';
import {
  CreatePartnerOfferDto,
  OfferStatusDto,
  PartnerOfferDto,
} from './partner-offer.dto';

/** Samo ponude sopstvene kuće: vlasništvo proverava `ManageOffersHandler`. */
@Controller('partner')
@Roles('partner')
export class PartnerOffersController {
  constructor(private readonly offers: ManageOffersHandler) {}

  @Get('provider')
  getProvider(@CurrentUser('userId') userId: string) {
    return this.offers.getProvider(userId);
  }

  @Get('offers')
  findAll(@CurrentUser('userId') userId: string) {
    return this.offers.findAll(userId);
  }

  @Post('offers')
  create(
    @CurrentUser() user: ActiveUserData,
    @Body() dto: CreatePartnerOfferDto,
  ) {
    return this.offers.create(user, dto);
  }

  @Get('offers/:id')
  findOne(
    @CurrentUser('userId') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.offers.findOne(userId, id);
  }

  @Patch('offers/:id')
  update(
    @CurrentUser() user: ActiveUserData,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PartnerOfferDto,
  ) {
    return this.offers.update(user, id, dto);
  }

  @Patch('offers/:id/status')
  setStatus(
    @CurrentUser() user: ActiveUserData,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { is_active }: OfferStatusDto,
  ) {
    return this.offers.setStatus(user, id, is_active);
  }

  @Get('offers/:id/changes')
  findChanges(
    @CurrentUser() user: ActiveUserData,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.offers.findChanges(user, id);
  }
}
