import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Provider } from 'src/common/entities/provider.entity';
import { Repository } from 'typeorm';
import { CreateProviderDto } from './create-provider.dto';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';

@Injectable()
export class CreateProviderHandler {
  constructor(
    @InjectRepository(Provider)
    private readonly providerRepo: Repository<Provider>,
  ) {}

  async execute(dto: CreateProviderDto) {
    const existing = await this.providerRepo.findOne({
      where: { name: dto.name },
    });
    if (existing) {
      throw new DomainConflictException('Provajder sa tim imenom već postoji.');
    }
    const provider = this.providerRepo.create(dto);
    return await this.providerRepo.save(provider);
  }
}
