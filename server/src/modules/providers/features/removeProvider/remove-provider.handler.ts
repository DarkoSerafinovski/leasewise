import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Provider } from 'src/common/entities/provider.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class RemoveProviderHandler {
  constructor(
    @InjectRepository(Provider)
    private readonly providerRepo: Repository<Provider>,
  ) {}

  async execute(id: string) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    if (!provider) {
      throw new EntityNotFoundException('Provajder ');
    }

    await this.providerRepo.remove(provider);
    return {
      success: true,
      message: 'Finansijski provajder je uspešno obrisan.',
    };
  }
}
