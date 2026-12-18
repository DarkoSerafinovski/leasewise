import { Controller, Get } from '@nestjs/common';
import { FindAllProvidersHandler } from './find-all-providers.handler';

@Controller('providers')
export class FindAllProvidersController {
  constructor(
    private readonly findAllProvidersHandler: FindAllProvidersHandler,
  ) {}

  @Get()
  async findAll() {
    return this.findAllProvidersHandler.execute();
  }
}
