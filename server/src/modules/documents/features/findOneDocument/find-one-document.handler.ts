import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDocument } from 'src/common/entities/user-document.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class FindOneDocumentHandler {
  constructor(
    @InjectRepository(UserDocument)
    private readonly userDocRepo: Repository<UserDocument>,
  ) {}

  async execute(id: string): Promise<UserDocument> {
    const doc = await this.userDocRepo.findOne({
      where: { id },
      relations: ['user', 'type'],
    });

    if (!doc) {
      throw new EntityNotFoundException('Dokument', id);
    }

    return doc;
  }
}
