import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DocumentStatus,
  UserDocument,
} from 'src/common/entities/user-document.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindUserDocumentsHandler {
  constructor(
    @InjectRepository(UserDocument)
    private readonly userDocRepo: Repository<UserDocument>,
  ) {}

  async execute(
    userId: string,
    status?: DocumentStatus,
  ): Promise<UserDocument[]> {
    return await this.userDocRepo.find({
      where: {
        user_id: userId,
        ...(status && { status }),
      },
      relations: ['type'],
      order: { uploaded_at: 'DESC' },
    });
  }
}
