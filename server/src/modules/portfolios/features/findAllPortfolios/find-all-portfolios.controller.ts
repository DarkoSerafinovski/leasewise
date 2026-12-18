import { Controller, Get } from '@nestjs/common';
import { FindAllPortfoliosHandler } from './find-all-portfolios.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('portfolios')
export class FindAllPortfoliosController {
  constructor(
    private readonly findAllPortfoliosHandler: FindAllPortfoliosHandler,
  ) {}

  @Get('my')
  async findAll(@CurrentUser('userId') userId: string) {
    return this.findAllPortfoliosHandler.execute(userId);
  }
}
