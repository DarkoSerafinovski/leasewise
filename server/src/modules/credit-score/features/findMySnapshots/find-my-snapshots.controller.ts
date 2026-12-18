import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { FindByUserIdHandler } from '../findByUserId/find-by-user-id.handler';

@Controller('credit-score')
export class FindMySnapshotsController {
  constructor(private readonly findByUserIdHandler: FindByUserIdHandler) {}

  @Get('my-snapshots')
  async findMy(@CurrentUser('userId') id: string) {
    return this.findByUserIdHandler.execute(id);
  }
}
