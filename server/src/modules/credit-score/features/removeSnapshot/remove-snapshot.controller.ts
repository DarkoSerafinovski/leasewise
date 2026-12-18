import {
  Controller,
  Delete,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { RemoveSnapshotHandler } from './remove-snapshot.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('credit-score')
export class RemoveSnapshotController {
  constructor(private readonly removeSnapshotHandler: RemoveSnapshotHandler) {}

  @Delete('snapshots/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.removeSnapshotHandler.execute(id);
  }
}
