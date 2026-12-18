import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DocumentStatus,
  UserDocument,
} from 'src/common/entities/user-document.entity';
import { Repository } from 'typeorm';
import { VerifyDocumentDto } from './verify-document.dto';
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
      relations: ['type'],
    });

    if (!document) {
      throw new EntityNotFoundException('Dokument', id);
    }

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
}
