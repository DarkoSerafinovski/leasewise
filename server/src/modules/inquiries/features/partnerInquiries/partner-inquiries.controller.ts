import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import {
  InquiryStatusDto,
  PartnerInquiriesQueryDto,
} from './partner-inquiries.dto';
import { PartnerInquiriesHandler } from './partner-inquiries.handler';

/** Samo upiti sopstvene kuće: vlasništvo proverava handler. */
@Controller('partner/inquiries')
@Roles('partner')
export class PartnerInquiriesController {
  constructor(private readonly handler: PartnerInquiriesHandler) {}

  @Get()
  findAll(
    @CurrentUser('userId') userId: string,
    @Query() query: PartnerInquiriesQueryDto,
  ) {
    return this.handler.findAll(userId, query);
  }

  @Get('export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="upiti.csv"')
  @Header('Cache-Control', 'no-store')
  exportCsv(
    @CurrentUser('userId') userId: string,
    @Query() { status }: PartnerInquiriesQueryDto,
  ): Promise<string> {
    return this.handler.exportCsv(userId, status);
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.NO_CONTENT)
  setStatus(
    @CurrentUser('userId') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { status }: InquiryStatusDto,
  ): Promise<void> {
    return this.handler.setStatus(userId, id, status);
  }
}
