import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { GetUserSimulationsHandler } from './get-user-simulations.handler';

@Controller('simulations')
export class GetUserSimulationsController {
  constructor(private readonly handler: GetUserSimulationsHandler) {}

  @Get()
  async handle(@CurrentUser('userId') id: string) {
    return await this.handler.execute(id);
  }
}
