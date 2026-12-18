import { Controller, Get, Param } from '@nestjs/common';
import { FindByUserIdHandler } from './find-by-user-id.handler';

@Controller('credit-score')
export class FindByUserIdController {
  constructor(private readonly findByUserIdHandler: FindByUserIdHandler) {}

  @Get('snapshots/user/:userId')
  async findByUserId(@Param('userId') userId: string) {
    return this.findByUserIdHandler.execute(userId);
  }
}
