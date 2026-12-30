import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductChange } from 'src/common/entities/product-change.entity';
import { UserRole } from 'src/common/entities/user.entity';
import { Repository } from 'typeorm';

const MAX_SHOWN = 50;

@Injectable()
export class GetProductChangesHandler {
  constructor(
    @InjectRepository(ProductChange)
    private readonly changeRepo: Repository<ProductChange>,
  ) {}

  /** Partner ne vidi email administratora, samo da je on menjao ponudu. */
  async execute(productId: string, viewerRole: string) {
    const rows = await this.changeRepo.find({
      select: { author: { id: true, email: true } },
      where: { product_id: productId },
      relations: { author: true },
      order: { created_at: 'DESC' },
      take: MAX_SHOWN,
    });
    const isAdmin = viewerRole === String(UserRole.ADMIN);
    return rows.map(
      ({ id, action, changes, created_at, author, author_role }) => ({
        id,
        action,
        changes,
        createdAt: created_at,
        authorRole: author_role,
        authorEmail:
          isAdmin || author_role === String(UserRole.PARTNER)
            ? (author?.email ?? null)
            : null,
      }),
    );
  }
}
