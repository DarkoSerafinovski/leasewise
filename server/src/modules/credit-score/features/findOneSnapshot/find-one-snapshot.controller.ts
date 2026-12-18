import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { FindOneSnapshotHandler } from './find-one-snapshot.handler';

@Controller('credit-score')
export class FindOneSnapshotController {
  constructor(
    private readonly findOneSnapshotHandler: FindOneSnapshotHandler,
  ) {}

  @Get('snapshots/:id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.findOneSnapshotHandler.execute(id);
  }
}
