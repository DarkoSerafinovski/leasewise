import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DocumentType } from 'src/common/entities/document-types.entity';
import {
  DocumentStatus,
  UserDocument,
} from 'src/common/entities/user-document.entity';
import { Repository } from 'typeorm';
import { CreateUserDocumentDto } from './create-user-document.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class UploadUserDocumentHandler {
  constructor(
    @InjectRepository(UserDocument)
    private readonly userDocRepo: Repository<UserDocument>,
    @InjectRepository(DocumentType)
    private readonly docTypeRepo: Repository<DocumentType>,
  ) {}

  async execute(dto: CreateUserDocumentDto, userId: string) {
    const docType = await this.docTypeRepo.findOne({
      where: { id: dto.doc_type_id },
    });
    if (!docType) {
      throw new EntityNotFoundException('Tip dokumenta', dto.doc_type_id);
    }

    const pendingDoc = await this.userDocRepo.findOne({
      where: {
        user_id: userId,
        doc_type_id: dto.doc_type_id,
        status: DocumentStatus.PENDING,
      },
    });

    if (pendingDoc) {
      throw new DomainConflictException(
        `Već imate dokument "${docType.name}" koji čeka na pregled. Ne možete poslati novi dok admin ne obradi postojeći.`,
      );
    }

    const newUserDoc = this.userDocRepo.create({
      user_id: userId,
      doc_type_id: dto.doc_type_id,
      file_url: dto.file_url,
      status: DocumentStatus.PENDING,
    });

    await this.userDocRepo.save(newUserDoc);

    return {
      success: true,
      message: `Novi dokument "${docType.name}" je uspešno poslat na verifikaciju.`,
    };
  }
}
