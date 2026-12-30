import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreatePartnerDto } from './create-partner.dto';
import { ManagePartnersHandler } from './manage-partners.handler';

/** Uključivanje i isključivanje naloga je zajedničko: `users/:id/toggle-status`. */
@Controller('partners')
export class ManagePartnersController {
  constructor(private readonly partners: ManagePartnersHandler) {}

  @Get()
  @Roles('admin')
  findAll() {
    return this.partners.findAll();
  }

  @Post()
  @Roles('admin')
  create(@Body() dto: CreatePartnerDto) {
    return this.partners.create(dto);
  }

  @Post(':id/invite')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  resendInvite(@Param('id', ParseUUIDPipe) id: string) {
    return this.partners.resendInvite(id);
  }
}
