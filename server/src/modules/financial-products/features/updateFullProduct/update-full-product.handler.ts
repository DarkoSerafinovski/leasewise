import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UpdateFullProductDto } from './update-full-product.dto';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { ProductCondition } from 'src/common/entities/product-condition.entity';
import { TaxShieldRule } from 'src/common/entities/tax-shield-rule.entity';
import { ProductEligibility } from 'src/common/entities/product-eligibility.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import {
  diffProducts,
  PRODUCT_RELATIONS,
  recordProductChange,
  type ChangeAuthor,
} from '../../product-changes';

@Injectable()
export class UpdateFullProductHandler {
  constructor(private readonly dataSource: DataSource) {}

  async execute(
    id: string,
    dto: UpdateFullProductDto,
    author: ChangeAuthor,
  ): Promise<FinancialProduct> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Zaključan red: istovremene izmene se beleže jedna za drugom.
      const product = await queryRunner.manager.findOne(FinancialProduct, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!product) {
        throw new EntityNotFoundException('Finansijski proizvod', id);
      }
      const load = () =>
        queryRunner.manager.findOneOrFail(FinancialProduct, {
          where: { id },
          relations: PRODUCT_RELATIONS,
        });
      const before = await load();

      const { conditions, eligibility, taxRules, ...mainFields } = dto;

      if (Object.keys(mainFields).length > 0) {
        await queryRunner.manager.update(FinancialProduct, id, mainFields);
      }

      if (conditions) {
        await queryRunner.manager.update(
          ProductCondition,
          { product_id: id },
          conditions,
        );
      }

      if (taxRules) {
        await queryRunner.manager.update(
          TaxShieldRule,
          { product_id: id },
          taxRules,
        );
      }

      if (eligibility && Array.isArray(eligibility)) {
        await queryRunner.manager.delete(ProductEligibility, {
          product: { id },
        });

        const newEligibility = eligibility.map((rule) =>
          queryRunner.manager.create(ProductEligibility, {
            ...rule,
            product: { id } as any,
          }),
        );

        await queryRunner.manager.save(newEligibility);
      }

      const after = await load();
      await recordProductChange(
        queryRunner.manager,
        id,
        author,
        'updated',
        diffProducts(before, after),
      );
      await queryRunner.commitTransaction();
      return after;
    } catch (err: any) {
      await queryRunner.rollbackTransaction();
      const errorMessage =
        err instanceof Error ? err.message : 'Nepoznata greška';

      if (err instanceof NotFoundException) {
        throw err;
      }

      throw new InternalServerErrorException(
        `Neuspešno ažuriranje proizvoda: ${errorMessage}`,
      );
    } finally {
      await queryRunner.release();
    }
  }
}
