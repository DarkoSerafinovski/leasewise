import { Injectable } from '@nestjs/common';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DataSource } from 'typeorm';
import { recordProductChange, type ChangeAuthor } from '../../product-changes';

@Injectable()
export class ToggleActiveStatusHandler {
  constructor(private readonly dataSource: DataSource) {}

  /** Bez `isActive` se stanje obrće. */
  execute(
    id: string,
    author: ChangeAuthor,
    isActive?: boolean,
  ): Promise<FinancialProduct> {
    return this.dataSource.transaction(async (manager) => {
      const product = await manager.findOne(FinancialProduct, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!product) {
        throw new EntityNotFoundException('Finansijski proizvod', id);
      }

      const before = product.is_active;
      const after = isActive ?? !before;
      if (after === before) return product;
      product.is_active = after;
      const saved = await manager.save(product);
      await recordProductChange(manager, id, author, 'updated', [
        { field: 'is_active', before, after },
      ]);
      return saved;
    });
  }
}
