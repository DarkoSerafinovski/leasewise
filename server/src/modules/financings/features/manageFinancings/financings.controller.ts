import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { assertOwnerOrAdmin } from 'src/common/auth/ownership';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { FinancingDto } from './financing.dto';
import { ManageFinancingsHandler } from './manage-financings.handler';

/** „Moje finansiranje“: krediti i lizinzi koje korisnik već otplaćuje. */
@Controller('financings')
@Roles('individual', 'business')
export class FinancingsController {
  constructor(private readonly handler: ManageFinancingsHandler) {}

  @Get()
  findMine(@CurrentUser('userId') userId: string) {
    return this.handler.findMine(userId);
  }

  @Post()
  create(@Body() dto: FinancingDto, @CurrentUser() user: ActiveUserData) {
    return this.handler.create(dto, user.userId, user.role);
  }

  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: FinancingDto,
    @CurrentUser() user: ActiveUserData,
  ) {
    const financing = await this.handler.findOneOrFail(id);
    assertOwnerOrAdmin(user, financing.user_id);
    return this.handler.update(financing, dto, user.role);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ActiveUserData,
  ): Promise<void> {
    const financing = await this.handler.findOneOrFail(id);
    assertOwnerOrAdmin(user, financing.user_id);
    await this.handler.remove(id);
  }
}
