import { Controller, Get } from '@nestjs/common';
import { GetOptionsHandler } from './get-options.handler';

@Controller('investment-profiles')
export class GetOptionsController {
  constructor(private readonly getOptionsHandler: GetOptionsHandler) {}

  @Get('options')
  async getOptions() {
    return this.getOptionsHandler.execute();
  }
}
