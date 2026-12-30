import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AssetType } from 'src/common/entities/asset.entity';
import {
  FinancialProduct,
  ProductType,
} from 'src/common/entities/financial-product.entity';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { Provider } from 'src/common/entities/provider.entity';
import { User } from 'src/common/entities/user.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { resolveContractAnnualRatePct } from 'src/common/finance/loan-math';
import { CreateFullProductHandler } from 'src/modules/financial-products/features/createFullProduct/create-full-product.handler';
import { GetProductChangesHandler } from 'src/modules/financial-products/features/getProductChanges/get-product-changes.handler';
import { ToggleActiveStatusHandler } from 'src/modules/financial-products/features/toggleActiveStatus/toggle-active-status.handler';
import { UpdateFullProductHandler } from 'src/modules/financial-products/features/updateFullProduct/update-full-product.handler';
import {
  PRODUCT_RELATIONS,
  type ChangeAuthor,
} from 'src/modules/financial-products/product-changes';
import { Not, Repository } from 'typeorm';
import { CreatePartnerOfferDto, PartnerOfferDto } from './partner-offer.dto';

/** Uobičajena poreska pravila za nove ponude; menja ih administrator. */
const DEFAULT_TAX_RULES = {
  vat_deductible_pct: 0,
  expense_recognition_pct: 100,
};

/** Ponude kuće kojoj partner pripada. Kuća se čita iz baze, ne iz zahteva. */
@Injectable()
export class ManageOffersHandler {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
    @InjectRepository(IndexRate)
    private readonly indexRateRepo: Repository<IndexRate>,
    private readonly createProduct: CreateFullProductHandler,
    private readonly updateProduct: UpdateFullProductHandler,
    private readonly toggleStatus: ToggleActiveStatusHandler,
    private readonly getChanges: GetProductChangesHandler,
  ) {}

  async getProvider(userId: string): Promise<Provider> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: { provider: true },
    });
    if (!user?.provider) {
      throw new ForbiddenException('Nalog nije povezan ni sa jednom kućom.');
    }
    return user.provider;
  }

  async findAll(userId: string): Promise<FinancialProduct[]> {
    const { id } = await this.getProvider(userId);
    return this.productRepo.find({
      where: { provider_id: id, product_type: Not(ProductType.MORTGAGE) },
      relations: PRODUCT_RELATIONS,
      order: { is_active: 'DESC', created_at: 'DESC' },
    });
  }

  async findOne(userId: string, offerId: string): Promise<FinancialProduct> {
    const provider = await this.getProvider(userId);
    const offer = await this.productRepo.findOne({
      where: { id: offerId, product_type: Not(ProductType.MORTGAGE) },
      relations: PRODUCT_RELATIONS,
    });
    if (!offer) throw new NotFoundException('Ponuda nije pronađena.');
    if (offer.provider_id !== provider.id) {
      throw new ForbiddenException('Nemate pristup ovoj ponudi.');
    }
    return offer;
  }

  /** Nova ponuda se ne prikazuje kupcima dok je partner ne objavi. */
  async create(author: ChangeAuthor, dto: CreatePartnerOfferDto) {
    const provider = await this.getProvider(author.userId);
    const { id } = await this.createProduct.execute(
      {
        providerId: provider.id,
        product_type: dto.product_type,
        max_dti_allowed: dto.max_dti_allowed,
        currency: 'EUR',
        conditions: await this.checkConditions(dto),
        eligibility: [
          { ...dto.vehicle, asset_type: AssetType.VEHICLE, is_allowed: true },
        ],
        taxRules: DEFAULT_TAX_RULES,
      },
      author,
      false,
    );
    return this.findOne(author.userId, id);
  }

  async update(author: ChangeAuthor, offerId: string, dto: PartnerOfferDto) {
    const offer = await this.findOne(author.userId, offerId);
    const isVehicle = ({ asset_type }: { asset_type: AssetType }) =>
      asset_type === AssetType.VEHICLE;
    const vehicle = offer.eligibility_rules.find(isVehicle);
    return this.updateProduct.execute(
      offerId,
      {
        max_dti_allowed: dto.max_dti_allowed,
        conditions: await this.checkConditions(dto),
        eligibility: [
          // Pravila za drugu imovinu partner ne vidi, pa ostaju ista.
          ...offer.eligibility_rules.filter((rule) => !isVehicle(rule)),
          {
            ...dto.vehicle,
            asset_type: AssetType.VEHICLE,
            is_allowed: vehicle?.is_allowed ?? true,
          },
        ],
      },
      author,
    );
  }

  async setStatus(author: ChangeAuthor, offerId: string, isActive: boolean) {
    await this.findOne(author.userId, offerId);
    await this.toggleStatus.execute(offerId, author, isActive);
    return this.findOne(author.userId, offerId);
  }

  async findChanges(author: ChangeAuthor, offerId: string) {
    await this.findOne(author.userId, offerId);
    return this.getChanges.execute(offerId, author.role);
  }

  /** Greška u kucanju ne sme da napravi ponudu sa nerealno niskom ratom. */
  private async checkConditions({ conditions, vehicle }: PartnerOfferDto) {
    const { min_asset_value: min, max_asset_value: max } = vehicle;
    if (min != null && max != null && min > max) {
      throw new BusinessValidationException(
        'Najniža cena vozila ne može biti veća od najviše.',
      );
    }

    let index: IndexRate | null = null;
    if (conditions.is_variable) {
      index = conditions.index_rate_id
        ? await this.indexRateRepo.findOneBy({ id: conditions.index_rate_id })
        : null;
      if (!index) {
        throw new BusinessValidationException(
          'Za promenljivu kamatu izaberite referentnu stopu.',
        );
      }
    }
    const contractRatePct = resolveContractAnnualRatePct({
      nominal_interest_rate: conditions.nominal_interest_rate,
      is_variable: conditions.is_variable,
      index_rate_ref: index,
    });
    if (conditions.effective_interest_rate < contractRatePct) {
      throw new BusinessValidationException(
        `EKS ne može biti manja od ukupne kamate (${contractRatePct
          .toFixed(2)
          .replace('.', ',')}%).`,
      );
    }
    return { ...conditions, index_rate_id: index?.id ?? null };
  }
}
