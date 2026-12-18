import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DocumentType } from 'src/common/entities/document-types.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllDocumentTypesHandler {
  constructor(
    @InjectRepository(DocumentType)
    private readonly docTypeRepo: Repository<DocumentType>,
  ) {}

  async execute(): Promise<DocumentType[]> {
    return await this.docTypeRepo.find({
      order: {
        name: 'ASC',
      },
    });
  }
}
