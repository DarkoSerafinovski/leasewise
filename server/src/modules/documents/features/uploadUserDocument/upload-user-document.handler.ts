import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DocumentType } from 'src/common/entities/document-types.entity';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import {
  DocumentStatus,
  UserDocument,
} from 'src/common/entities/user-document.entity';
import { Repository } from 'typeorm';
import { CreateUserDocumentDto } from './create-user-document.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import {
  assertValidDocumentFile,
  sanitizeOriginalName,
  type IncomingDocumentFile,
} from '../../storage/document-file';
import { audiencesForRole } from '../../document-audience';
import { DocumentStorageService } from '../../storage/document-storage.service';

@Injectable()
export class UploadUserDocumentHandler {
  constructor(
    @InjectRepository(UserDocument)
    private readonly userDocRepo: Repository<UserDocument>,
    @InjectRepository(DocumentType)
    private readonly docTypeRepo: Repository<DocumentType>,
    private readonly storage: DocumentStorageService,
  ) {}

  async execute(
    dto: CreateUserDocumentDto,
    { userId, role }: ActiveUserData,
    file: IncomingDocumentFile | undefined,
  ) {
    const kind = assertValidDocumentFile(file);

    const docType = await this.docTypeRepo.findOne({
      where: { id: dto.doc_type_id },
    });
    if (!docType) {
      throw new EntityNotFoundException('Tip dokumenta', dto.doc_type_id);
    }

    if (!audiencesForRole(role).includes(docType.audience)) {
      throw new BusinessValidationException(
        `Dokument "${docType.name}" nije potreban za vašu vrstu naloga.`,
      );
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

    // Fajl se upisuje tek posle svih provera; ako upis u bazu ne uspe, briše se.
    const validFile = file as IncomingDocumentFile;
    const key = await this.storage.save(userId, validFile.buffer, kind);

    try {
      const newUserDoc = this.userDocRepo.create({
        user_id: userId,
        doc_type_id: dto.doc_type_id,
        file_url: key,
        original_name: sanitizeOriginalName(validFile.originalname),
        mime_type: kind.mime,
        size_bytes: validFile.size,
        status: DocumentStatus.PENDING,
      });

      await this.userDocRepo.save(newUserDoc);
    } catch (error) {
      await this.storage.remove(key).catch(() => undefined);
      throw error;
    }

    return {
      success: true,
      message: `Novi dokument "${docType.name}" je uspešno poslat na verifikaciju.`,
    };
  }
}
