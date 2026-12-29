import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DocumentStatus,
  UserDocument,
} from 'src/common/entities/user-document.entity';
import { Repository } from 'typeorm';
import { VerifyDocumentDto } from './verify-document.dto';
import { getDeclaredIncome } from 'src/common/finance/income-proof';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class VerifyDocumentHandler {
  constructor(
    @InjectRepository(UserDocument)
    private readonly userDocRepo: Repository<UserDocument>,
  ) {}

  async execute(id: string, dto: VerifyDocumentDto) {
    const document = await this.userDocRepo.findOne({
      where: { id },
      relations: [
        'type',
        'user',
        'user.individualProfile',
        'user.businessProfile',
      ],
    });

    if (!document) {
      throw new EntityNotFoundException('Dokument', id);
    }

    const isVerified = dto.status === DocumentStatus.VERIFIED;
    document.verified_income =
      isVerified && document.type.proves_income
        ? this.confirmIncome(document, dto.confirmed_income)
        : null;
    document.verified_at = isVerified ? new Date() : null;
    document.status = dto.status;
    document.rejection_reason =
      dto.status === DocumentStatus.REJECTED
        ? (dto.rejection_reason ?? null)
        : null;

    await this.userDocRepo.save(document);

    const statusMessage =
      dto.status === DocumentStatus.VERIFIED ? 'odobren' : 'odbijen';

    return {
      success: true,
      message: `Dokument "${document.type.name}" je uspešno ${statusMessage}.`,
    };
  }

  /** Potvrđuje se samo iznos koji je administrator video pored dokumenta. */
  private confirmIncome(
    { user }: UserDocument,
    confirmed: number | undefined,
  ): number {
    const declared = getDeclaredIncome(user);
    if (declared === null) {
      throw new BusinessValidationException(
        'Korisnik nije uneo prihod na profilu, pa nema šta da se potvrdi.',
      );
    }
    if (confirmed !== declared) {
      throw new DomainConflictException(
        'Prihod na profilu nije isti kao iznos koji potvrđujete. Osvežite stranu i proverite ponovo.',
      );
    }
    return declared;
  }
}
