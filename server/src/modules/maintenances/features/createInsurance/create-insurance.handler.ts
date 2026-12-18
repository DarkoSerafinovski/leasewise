import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetAssetDetailsHandler } from '../../../assets/features/get-asset-details/get-asset-details.handler';
import { CreateInsuranceDto } from './create-insurance.dto';
import { Insurance } from 'src/common/entities/insurance.entity';

@Injectable()
export class CreateInsuranceHandler {
  constructor(
    @InjectRepository(Insurance)
    private readonly insuranceRepo: Repository<Insurance>,
    private readonly getAssetDetailsHandler: GetAssetDetailsHandler,
  ) {}

  async execute(dto: CreateInsuranceDto): Promise<Insurance> {
    await this.getAssetDetailsHandler.execute(dto.asset_id);

    const insurance = this.insuranceRepo.create(dto);
    return await this.insuranceRepo.save(insurance);
  }
}
