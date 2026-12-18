import { Controller, Get, Param } from '@nestjs/common';
import { CalculatePortfolioReturnHandler } from './calculate-portfolio-return.handler';

@Controller('investments')
export class CalculatePortfolioReturnController {
  constructor(
    private readonly calculatePortfolioReturnHandler: CalculatePortfolioReturnHandler,
  ) {}

  @Get(':id/return-projection')
  async getPortfolioReturn(@Param('id') id: string) {
    const result = await this.calculatePortfolioReturnHandler.execute(id);
    return {
      success: true,
      data: result,
    };
  }
}
