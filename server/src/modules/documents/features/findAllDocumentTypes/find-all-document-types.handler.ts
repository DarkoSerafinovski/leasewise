import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DocumentType } from 'src/common/entities/document-types.entity';
import { In, Repository } from 'typeorm';
import { audiencesForRole } from '../../document-audience';

@Injectable()
export class FindAllDocumentTypesHandler {
  constructor(
    @InjectRepository(DocumentType)
    private readonly docTypeRepo: Repository<DocumentType>,
  ) {}

  async execute(role: string): Promise<DocumentType[]> {
    return await this.docTypeRepo.find({
      where: { audience: In(audiencesForRole(role)) },
      order: {
        name: 'ASC',
      },
    });
  }
}
