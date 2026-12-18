import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Provider } from 'src/common/entities/provider.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FindAllProvidersHandler {
  constructor(
    @InjectRepository(Provider)
    private readonly providerRepo: Repository<Provider>,
  ) {}

  async execute() {
    return await this.providerRepo.find();
  }
}
