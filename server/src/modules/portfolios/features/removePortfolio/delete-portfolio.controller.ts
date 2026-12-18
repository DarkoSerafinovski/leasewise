import { Controller, Delete, Param, ParseUUIDPipe } from '@nestjs/common';
import { DeletePortfolioHandler } from './delete-portfolio.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('portfolios')
export class DeletePortfolioController {
  constructor(
    private readonly deletePortfolioHandler: DeletePortfolioHandler,
  ) {}

  @Delete(':id')
  async remove(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.deletePortfolioHandler.execute(id, userId);
  }
}
