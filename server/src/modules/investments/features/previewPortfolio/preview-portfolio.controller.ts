import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { PreviewPortfolioDto } from './preview-portfolio.dto';
import { PreviewPortfolioHandler } from './preview-portfolio.handler';

/** Samo računa, ništa ne čuva i ne čita tuđe portfolije (ulaz su instrumenti iz kataloga). */
@Controller('investments')
export class PreviewPortfolioController {
  constructor(
    private readonly previewPortfolioHandler: PreviewPortfolioHandler,
  ) {}

  @Post('portfolio-preview')
  @HttpCode(HttpStatus.OK)
  async preview(@Body() dto: PreviewPortfolioDto) {
    return this.previewPortfolioHandler.execute(dto);
  }
}
