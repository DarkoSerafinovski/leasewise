import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { FindAllUsersHandler } from './find-all-users.handler';
import { GetUsersFilterDto } from './find-all-users-filter.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('users')
export class FindAllUsersController {
  constructor(private readonly findAllUsersHandler: FindAllUsersHandler) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin')
  async findAll(@Query() filters: GetUsersFilterDto) {
    return this.findAllUsersHandler.execute(filters);
  }
}
