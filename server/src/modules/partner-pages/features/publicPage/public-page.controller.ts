import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { Public } from 'src/modules/auth/decorators/public.decorator';
import { PageOffersDto } from './page-offers.dto';
import { PublicPageHandler } from './public-page.handler';

@Controller('pages')
@Public()
@UseGuards(UserThrottlerGuard)
@Throttle({ default: { limit: 90, ttl: 60_000 } })
export class PublicPageController {
  constructor(private readonly pages: PublicPageHandler) {}

  @Get(':slug')
  find(@Param('slug') slug: string) {
    return this.pages.find(slug);
  }

  /** Adresa nosi verziju loga, pa sme dugo da ostane u kešu. */
  @Get(':slug/logo')
  @Header('Cache-Control', 'public, max-age=604800')
  @Header('X-Content-Type-Options', 'nosniff')
  async logo(@Param('slug') slug: string): Promise<StreamableFile> {
    const { stream, size, type } = await this.pages.openLogo(slug);
    return new StreamableFile(stream, { type, length: size });
  }

  @Post(':slug/offers')
  @HttpCode(HttpStatus.OK)
  calculate(@Param('slug') slug: string, @Body() dto: PageOffersDto) {
    return this.pages.calculate(slug, dto);
  }
}
