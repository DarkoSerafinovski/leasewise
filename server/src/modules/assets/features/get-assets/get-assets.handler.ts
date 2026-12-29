import { calculateAssetTotalPrice } from 'src/common/finance/asset-price';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Asset } from 'src/common/entities/asset.entity';
import { GetAssetsFilterDto } from 'src/common/entities/get-assets-filter.dto';
import { Repository } from 'typeorm';

@Injectable()
export class GetAssetsHandler {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
  ) {}

  async execute(filters: GetAssetsFilterDto) {
    const query = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.vehicle', 'vehicle')
      .leftJoinAndSelect('asset.property', 'property')
      .leftJoinAndSelect('asset.assetFeatures', 'af');

    if (filters.type) {
      query.andWhere('asset.asset_type = :type', { type: filters.type });
    }

    if (filters.minPrice) {
      query.andWhere('asset.base_price >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }

    if (filters.maxPrice) {
      query.andWhere('asset.base_price <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    if (filters.currency) {
      query.andWhere('asset.currency = :currency', {
        currency: filters.currency,
      });
    }

    const search = filters.search?.trim();
    if (search) {
      query.andWhere(`CONCAT(vehicle.make, ' ', vehicle.model) ILIKE :search`, {
        search: `%${search}%`,
      });
    }

    if (filters.make) {
      query.andWhere('vehicle.make ILIKE :make', { make: `%${filters.make}%` });
    }

    if (filters.model) {
      query.andWhere('vehicle.model ILIKE :model', {
        model: `%${filters.model}%`,
      });
    }

    if (filters.minYear) {
      query.andWhere('vehicle.production_year >= :minYear', {
        minYear: filters.minYear,
      });
    }

    if (filters.maxYear) {
      query.andWhere('vehicle.production_year <= :maxYear', {
        maxYear: filters.maxYear,
      });
    }

    if (filters.fuelTypes && filters.fuelTypes.length > 0) {
      query.andWhere('vehicle.fuel_type IN (:...fuels)', {
        fuels: filters.fuelTypes,
      });
    }

    if (filters.bodyTypes && filters.bodyTypes.length > 0) {
      query.andWhere('vehicle.body_type IN (:...bodies)', {
        bodies: filters.bodyTypes,
      });
    }

    if (filters.minSqMeters) {
      query.andWhere('property.sq_meters >= :minSq', {
        minSq: filters.minSqMeters,
      });
    }

    if (filters.maxSqMeters) {
      query.andWhere('property.sq_meters <= :maxSq', {
        maxSq: filters.maxSqMeters,
      });
    }

    if (filters.locationZone) {
      query.andWhere('property.location_zone ILIKE :zone', {
        zone: `%${filters.locationZone}%`,
      });
    }

    if (filters.minRent) {
      query.andWhere('property.estimated_monthly_rent >= :minRent', {
        minRent: filters.minRent,
      });
    }

    if (filters.maxRent) {
      query.andWhere('property.estimated_monthly_rent <= :maxRent', {
        maxRent: filters.maxRent,
      });
    }

    if (filters.minTax) {
      query.andWhere('property.annual_property_tax >= :minTax', {
        minTax: filters.minTax,
      });
    }

    if (filters.maxTax) {
      query.andWhere('property.annual_property_tax <= :maxTax', {
        maxTax: filters.maxTax,
      });
    }

    if (filters.minYearBuilt) {
      query.andWhere('property.year_built >= :minYearBuilt', {
        minYearBuilt: filters.minYearBuilt,
      });
    }

    if (filters.maxYearBuilt) {
      query.andWhere('property.year_built <= :maxYearBuilt', {
        maxYearBuilt: filters.maxYearBuilt,
      });
    }

    const limit = filters.per_page || 10;
    const page = filters.page || 1;
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    const order = filters.sortOrder || 'DESC';

    if (filters.sortBy) {
      const sortBy = filters.sortBy;
      if (['make', 'model', 'production_year'].includes(sortBy)) {
        query.orderBy(`vehicle.${sortBy}`, order);
      } else if (['sq_meters', 'location_zone'].includes(sortBy)) {
        query.orderBy(`property.${sortBy}`, order);
      } else {
        query.orderBy(`asset.${sortBy}`, order);
      }
    } else {
      query.orderBy('asset.base_price', order);
    }

    const [data, total] = await query.getManyAndCount();

    const dataWithTotals = data.map((asset) => ({
      ...asset,
      total_price: calculateAssetTotalPrice(asset),
    }));

    return {
      data: dataWithTotals,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
