import { describeError } from 'src/common/logging/describe-error';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DocumentType } from 'src/common/entities/document-types.entity';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class DeleteDocumentTypeHandler {
  constructor(
    @InjectRepository(DocumentType)
    private readonly docTypeRepo: Repository<DocumentType>,
  ) {}

  async execute(id: number) {
    const type = await this.docTypeRepo.findOne({ where: { id } });
    if (!type) {
      throw new EntityNotFoundException('Tip dokumenta', id);
    }

    try {
      await this.docTypeRepo.delete(id);
      return { success: true, message: 'Tip dokumenta je obrisan.' };
    } catch (error) {
      Logger.error(describeError(error), 'DeleteDocumentTypeHandler');
      throw new DomainConflictException(
        'Ne možete obrisati tip koji korisnici već koriste.',
      );
    }
  }
}
