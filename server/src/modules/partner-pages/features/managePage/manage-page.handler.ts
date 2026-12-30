import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PartnerPage } from 'src/common/entities/partner-page.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { describeError } from 'src/common/logging/describe-error';
import {
  assertValidDocumentFile,
  type IncomingDocumentFile,
} from 'src/modules/documents/storage/document-file';
import { DocumentStorageService } from 'src/modules/documents/storage/document-storage.service';
import { Repository } from 'typeorm';
import { PageOffersService } from '../../page-offers.service';
import { toPageView } from '../../page-view';
import { PartnerPagesService } from '../../partner-pages.service';
import type { UpdatePageDto } from './update-page.dto';

export const MAX_LOGO_SIZE_BYTES = 1024 * 1024;
const LOGO_FOLDER = 'logos';

@Injectable()
export class ManagePageHandler {
  private readonly logger = new Logger(ManagePageHandler.name);

  constructor(
    @InjectRepository(PartnerPage)
    private readonly pageRepo: Repository<PartnerPage>,
    private readonly pages: PartnerPagesService,
    private readonly offers: PageOffersService,
    private readonly storage: DocumentStorageService,
  ) {}

  async find(userId: string) {
    return this.describe(await this.pages.findOwn(userId));
  }

  async update(userId: string, dto: UpdatePageDto) {
    const page = await this.pages.findOwn(userId);
    const isSalon = !page.provider_id;
    if (isSalon && dto.offered_provider_ids) {
      const known = new Set(
        (await this.offers.findProviders()).map(({ id }) => id),
      );
      // Kuća koja u međuvremenu više nema ponude se samo izostavlja.
      page.offered_provider_ids = [...new Set(dto.offered_provider_ids)].filter(
        (id) => known.has(id),
      );
    }
    page.color = dto.color.toLowerCase();
    page.headline = dto.headline ?? null;
    page.intro = dto.intro ?? null;
    page.phone = dto.phone ?? null;
    page.email = dto.email ?? null;
    page.address = dto.address ?? null;
    page.website = dto.website ?? null;
    page.is_published = dto.is_published;

    if (page.is_published) {
      if (!page.phone && !page.email) {
        throw new BusinessValidationException(
          'Pre objavljivanja unesite telefon ili email, da kupci mogu da vam se jave.',
        );
      }
      if (isSalon && page.offered_provider_ids.length === 0) {
        throw new BusinessValidationException(
          'Pre objavljivanja izaberite bar jednu kuću.',
        );
      }
    }
    return this.describe(await this.pageRepo.save(page));
  }

  async setLogo(userId: string, file: IncomingDocumentFile | undefined) {
    const page = await this.pages.findOwn(userId);
    const kind = assertValidDocumentFile(file);
    if (kind.mime === 'application/pdf') {
      throw new BusinessValidationException('Logo mora da bude PNG ili JPG.');
    }
    if (!file || file.size > MAX_LOGO_SIZE_BYTES) {
      throw new BusinessValidationException('Logo može imati najviše 1 MB.');
    }
    const key = await this.storage.save(LOGO_FOLDER, file.buffer, kind);
    return this.replaceLogo(page, key);
  }

  async removeLogo(userId: string) {
    return this.replaceLogo(await this.pages.findOwn(userId), null);
  }

  private async replaceLogo(page: PartnerPage, key: string | null) {
    const oldKey = page.logo_key;
    try {
      await this.pageRepo.update(page.id, { logo_key: key });
    } catch (error) {
      if (key) await this.removeFile(key);
      throw error;
    }
    if (oldKey) await this.removeFile(oldKey);
    return this.describe({ ...page, logo_key: key });
  }

  /** Zaostao fajl nije razlog da izmena ne uspe. */
  private async removeFile(key: string) {
    try {
      await this.storage.remove(key);
    } catch (error) {
      this.logger.error(`Logo nije obrisan: ${describeError(error)}`);
    }
  }

  private async describe(page: PartnerPage) {
    return {
      ...toPageView(page),
      isPublished: page.is_published,
      offeredProviderIds: page.offered_provider_ids,
      /** Kuće koje salon može da izabere. */
      providers: page.provider_id ? [] : await this.offers.findProviders(),
    };
  }
}
