import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/entities/user.entity';
import { GetProductChangesHandler } from './get-product-changes.handler';

@Controller('financial-products')
export class GetProductChangesController {
  constructor(private readonly getProductChanges: GetProductChangesHandler) {}

  @Get(':id/changes')
  @Roles('admin')
  findChanges(@Param('id', ParseUUIDPipe) id: string) {
    return this.getProductChanges.execute(id, UserRole.ADMIN);
  }
}
