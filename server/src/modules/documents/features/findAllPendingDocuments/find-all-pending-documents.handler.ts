import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DocumentStatus,
  UserDocument,
} from 'src/common/entities/user-document.entity';
import type { User } from 'src/common/entities/user.entity';
import { getDeclaredIncome } from 'src/common/finance/income-proof';
import { Repository } from 'typeorm';

/** Bez profila korisnika: administratoru treba samo iznos koji potvrđuje. */
export type PendingDocument = Omit<UserDocument, 'user'> & {
  user: Pick<User, 'id' | 'email' | 'role' | 'isActive'>;
  declared_income: number | null;
};

@Injectable()
export class FindAllPendingDocumentsHandler {
  constructor(
    @InjectRepository(UserDocument)
    private readonly userDocRepo: Repository<UserDocument>,
  ) {}

  async execute(): Promise<PendingDocument[]> {
    const documents = await this.userDocRepo.find({
      where: { status: DocumentStatus.PENDING },
      relations: [
        'user',
        'type',
        'user.individualProfile',
        'user.businessProfile',
      ],
      order: { uploaded_at: 'ASC' },
    });
    return documents.map(({ user, ...document }) => {
      const { id, email, role, isActive } = user;
      return {
        ...document,
        user: { id, email, role, isActive },
        declared_income: document.type.proves_income
          ? getDeclaredIncome(user)
          : null,
      };
    });
  }
}
