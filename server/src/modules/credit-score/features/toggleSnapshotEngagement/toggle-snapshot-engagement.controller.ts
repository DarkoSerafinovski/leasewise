import {
  Controller,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ToggleSnapshotEngagementHandler } from './toggle-snapshot-engagement.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('credit-score')
export class ToggleSnapshotEngagementController {
  constructor(
    private readonly toggleSnapshotEngagementHandler: ToggleSnapshotEngagementHandler,
  ) {}

  @Patch('activate/:snapshotId')
  @UseGuards(RolesGuard)
  @Roles('individual', 'business')
  async toggleEngagement(
    @Param('snapshotId', new ParseUUIDPipe()) snapshotId: string,
  ) {
    return this.toggleSnapshotEngagementHandler.execute(snapshotId, true);
  }
}
