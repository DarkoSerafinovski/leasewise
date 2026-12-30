import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateFullProductDto } from './create-full-product.dto';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { ProductCondition } from 'src/common/entities/product-condition.entity';
import { ProductEligibility } from 'src/common/entities/product-eligibility.entity';
import { TaxShieldRule } from 'src/common/entities/tax-shield-rule.entity';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { Provider } from 'src/common/entities/provider.entity';
import { recordProductChange, type ChangeAuthor } from '../../product-changes';

@Injectable()
export class CreateFullProductHandler {
  constructor(private readonly dataSource: DataSource) {}

  async execute(
    dto: CreateFullProductDto,
    author: ChangeAuthor,
    isActive = true,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Provera da li provider postoji u bazi
      const providerExists = await queryRunner.manager.findOne(Provider, {
        where: { id: dto.providerId },
      });
      if (!providerExists) {
        throw new NotFoundException(
          `Financial provider sa ID-jem '${dto.providerId}' ne postoji.`,
        );
      }

      // 2. Provera da li index_rate_id postoji (ako je prosleđen u uslovima)
      if (dto.conditions?.index_rate_id) {
        const indexRateExists = await queryRunner.manager.findOne(IndexRate, {
          where: { id: dto.conditions.index_rate_id },
        });
        if (!indexRateExists) {
          throw new NotFoundException(
            `Index rate sa ID-jem '${dto.conditions.index_rate_id}' ne postoji.`,
          );
        }
      }

      // 3. Ako provere prođu, nastavljamo sa kreiranjem proizvoda
      const product = queryRunner.manager.create(FinancialProduct, {
        provider_id: dto.providerId,
        product_type: dto.product_type,
        max_dti_allowed: dto.max_dti_allowed,
        currency: dto.currency,
        is_active: isActive,
      });
      const savedProduct = await queryRunner.manager.save(product);

      if (dto.conditions) {
        const conditions = queryRunner.manager.create(ProductCondition, {
          ...dto.conditions,
          product_id: savedProduct.id,
        });
        await queryRunner.manager.save(conditions);
      }

      if (dto.eligibility && dto.eligibility.length > 0) {
        const eligibilityRules = dto.eligibility.map((rule) =>
          queryRunner.manager.create(ProductEligibility, {
            ...rule,
            product: savedProduct,
          }),
        );
        await queryRunner.manager.save(eligibilityRules);
      }

      if (dto.taxRules) {
        const taxRules = queryRunner.manager.create(TaxShieldRule, {
          ...dto.taxRules,
          product_id: savedProduct.id,
        });
        await queryRunner.manager.save(taxRules);
      }

      await recordProductChange(
        queryRunner.manager,
        savedProduct.id,
        author,
        'created',
      );
      await queryRunner.commitTransaction();

      return savedProduct;
    } catch (err) {
      await queryRunner.rollbackTransaction();

      // Ako je već bačen naš NotFoundException (ili neki drugi HttpException), samo ga prosledi dalje
      if (err instanceof NotFoundException) {
        throw err;
      }

      const errorMessage =
        err instanceof Error ? err.message : 'Nepoznata greška';

      throw new InternalServerErrorException(
        `Greška pri kreiranju kompletnog proizvoda: ${errorMessage}`,
      );
    } finally {
      await queryRunner.release();
    }
  }
}
