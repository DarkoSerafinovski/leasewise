import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DocumentStatus,
  UserDocument,
} from 'src/common/entities/user-document.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllPendingDocumentsHandler {
  constructor(
    @InjectRepository(UserDocument)
    private readonly userDocRepo: Repository<UserDocument>,
  ) {}

  async execute(): Promise<UserDocument[]> {
    return await this.userDocRepo.find({
      where: { status: DocumentStatus.PENDING },
      relations: ['user', 'type'],
      order: { uploaded_at: 'ASC' },
    });
  }
}
