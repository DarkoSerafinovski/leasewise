import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateDocumentTypeDto } from './create-document-type.dto';
import { DocumentType } from 'src/common/entities/document-types.entity';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateDocumentTypeHandler {
  constructor(
    @InjectRepository(DocumentType)
    private readonly docTypeRepo: Repository<DocumentType>,
  ) {}

  async execute(dto: CreateDocumentTypeDto) {
    const codeFormatted = dto.code.toUpperCase();

    const existing = await this.docTypeRepo.findOne({
      where: [{ code: codeFormatted }, { name: dto.name }],
    });

    if (existing) {
      const conflictField =
        existing.code === codeFormatted ? 'kodom' : 'imenom';
      throw new DomainConflictException(
        `Tip dokumenta sa tim ${conflictField} već postoji.`,
      );
    }

    const newType = this.docTypeRepo.create({
      ...dto,
      code: codeFormatted,
    });

    await this.docTypeRepo.save(newType);

    return {
      success: true,
      message: `Tip dokumenta "${dto.name}" je uspešno kreiran pod kodom ${codeFormatted}.`,
    };
  }
}
