import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PartnerPage } from 'src/common/entities/partner-page.entity';
import { calculatePageOffers } from 'src/common/finance/page-offers';
import { DocumentStorageService } from 'src/modules/documents/storage/document-storage.service';
import { Repository } from 'typeorm';
import { PageOffersService } from '../../page-offers.service';
import { toPageView } from '../../page-view';
import type { PageOffersDto } from './page-offers.dto';

@Injectable()
export class PublicPageHandler {
  constructor(
    @InjectRepository(PartnerPage)
    private readonly pageRepo: Repository<PartnerPage>,
    private readonly offers: PageOffersService,
    private readonly storage: DocumentStorageService,
  ) {}

  async find(slug: string) {
    return toPageView(await this.findPublished(slug));
  }

  /** Ništa se ne čuva: kupac ne ostavlja podatke dok sam ne pozove. */
  async calculate(slug: string, dto: PageOffersDto) {
    const page = await this.findPublished(slug);
    return calculatePageOffers(await this.offers.findForPage(page), dto);
  }

  /** Logo nije tajna, a partneru treba i pre nego što objavi stranu. */
  async openLogo(slug: string) {
    const page = await this.pageRepo.findOneBy({ slug });
    if (!page?.logo_key) throw new NotFoundException('Logo nije pronađen.');
    const file = await this.storage.open(page.logo_key);
    return {
      ...file,
      type: page.logo_key.endsWith('.png') ? 'image/png' : 'image/jpeg',
    };
  }

  private async findPublished(slug: string): Promise<PartnerPage> {
    const page = await this.pageRepo.findOne({
      where: { slug, is_published: true },
      relations: { provider: true },
    });
    if (!page) throw new NotFoundException('Strana nije pronađena.');
    return page;
  }
}
