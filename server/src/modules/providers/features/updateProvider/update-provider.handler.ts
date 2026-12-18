import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Provider } from 'src/common/entities/provider.entity';
import { Repository } from 'typeorm';
import { UpdateProviderDto } from './update-provider.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class UpdateProviderHandler {
  constructor(
    @InjectRepository(Provider)
    private readonly providerRepo: Repository<Provider>,
  ) {}

  async execute(id: string, dto: UpdateProviderDto) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    if (!provider) {
      throw new EntityNotFoundException('Provajder ');
    }

    Object.assign(provider, dto);
    return await this.providerRepo.save(provider);
  }
}
