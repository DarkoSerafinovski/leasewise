import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import type { Vehicle } from 'src/common/entities/vehicles.entity';
import { calculateAssetTotalPrice } from 'src/common/finance/asset-price';
import { LessThanOrEqual, Repository } from 'typeorm';
import { FindSimilarVehiclesDto } from './find-similar-vehicles.dto';

const MAX_RESULTS = 3;
/** Vozilo je slično ako se cena razlikuje najviše 30%. */
const MAX_PRICE_GAP = 0.3;
/** Drugo gorivo vredi kao 15% razlike u ceni, a godina starosti kao 2%. */
const FUEL_PENALTY = 0.15;
const AGE_PENALTY_PER_YEAR = 0.02;

/** Ruta je javna, pa se vraća samo ono što kartica prikazuje. */
export interface SimilarVehicle {
  id: string;
  total_price: number;
  currency: string;
  vehicle: Pick<
    Vehicle,
    | 'asset_id'
    | 'make'
    | 'model'
    | 'production_year'
    | 'fuel_type'
    | 'body_type'
  >;
}

@Injectable()
export class FindSimilarVehiclesHandler {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
  ) {}

  async execute(dto: FindSimilarVehiclesDto): Promise<SimilarVehicle[]> {
    const assets = await this.assetRepo.find({
      where: {
        asset_type: AssetType.VEHICLE,
        currency: 'EUR',
        base_price: LessThanOrEqual(dto.price * (1 + MAX_PRICE_GAP)),
      },
      relations: ['vehicle', 'assetFeatures'],
    });
    const currentYear = new Date().getFullYear();

    return assets
      .flatMap(({ id, currency, vehicle, ...asset }) => {
        if (!vehicle) return [];
        const total_price = calculateAssetTotalPrice(asset);
        const priceGap = Math.abs(total_price - dto.price) / dto.price;
        if (priceGap > MAX_PRICE_GAP) return [];

        const age = Math.max(currentYear - vehicle.production_year, 0);
        const difference =
          priceGap +
          (vehicle.fuel_type === dto.fuelType ? 0 : FUEL_PENALTY) +
          Math.abs(age - dto.vehicleAgeYears) * AGE_PENALTY_PER_YEAR;
        const { asset_id, make, model, production_year, fuel_type, body_type } =
          vehicle;
        return [
          {
            difference,
            result: {
              id,
              total_price,
              currency,
              vehicle: {
                asset_id,
                make,
                model,
                production_year,
                fuel_type,
                body_type,
              },
            },
          },
        ];
      })
      .sort((a, b) => a.difference - b.difference)
      .slice(0, MAX_RESULTS)
      .map(({ result }) => result);
  }
}
