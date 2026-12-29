import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DocumentType } from 'src/common/entities/document-types.entity';
import { Repository } from 'typeorm';
import { UpdateDocumentTypeDto } from './update-document-type.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class UpdateDocumentTypeHandler {
  constructor(
    @InjectRepository(DocumentType)
    private readonly docTypeRepo: Repository<DocumentType>,
  ) {}

  async execute(id: number, dto: UpdateDocumentTypeDto) {
    const type = await this.docTypeRepo.findOne({ where: { id } });
    if (!type) {
      throw new EntityNotFoundException('Tip dokumenta', id);
    }

    if (dto.code) {
      const codeUpper = dto.code.toUpperCase();
      const existingCode = await this.docTypeRepo.findOne({
        where: { code: codeUpper },
      });
      if (existingCode && existingCode.id !== id) {
        throw new DomainConflictException(
          `Kod ${codeUpper} je već u upotrebi.`,
        );
      }
      type.code = codeUpper;
    }

    if (dto.name) {
      const existingName = await this.docTypeRepo.findOne({
        where: { name: dto.name },
      });
      if (existingName && existingName.id !== id) {
        throw new DomainConflictException(
          `Tip dokumenta sa nazivom "${dto.name}" već postoji.`,
        );
      }
      type.name = dto.name;
    }

    if (dto.is_mandatory !== undefined) {
      type.is_mandatory = dto.is_mandatory;
    }

    if (dto.proves_income !== undefined) {
      type.proves_income = dto.proves_income;
    }

    if (dto.audience !== undefined) {
      type.audience = dto.audience;
    }

    await this.docTypeRepo.save(type);

    return { success: true, message: 'Tip dokumenta je uspešno ažuriran.' };
  }
}
