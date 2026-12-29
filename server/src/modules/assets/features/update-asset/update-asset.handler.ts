import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetAssetDetailsHandler } from '../get-asset-details/get-asset-details.handler';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { Vehicle } from 'src/common/entities/vehicles.entity';
import { Property } from 'src/common/entities/property.entity';
import { AssetFeature } from 'src/common/entities/asset-feature-entity';
import { AssetMaintenance } from 'src/common/entities/asset-maintenance.entity';
import { Insurance } from 'src/common/entities/insurance.entity';
import { UpdateAssetDto } from './dtos/update-asset.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class UpdateAssetHandler {
  constructor(
    private readonly dataSource: DataSource,
    private readonly getAssetDetailsHandler: GetAssetDetailsHandler,
  ) {}

  async execute(id: string, dto: UpdateAssetDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const asset = await queryRunner.manager.findOne(Asset, {
        where: { id },
        relations: [
          'vehicle',
          'property',
          'assetFeatures',
          'maintenances',
          'insurances',
        ],
      });

      if (!asset) {
        throw new EntityNotFoundException('Predmet');
      }

      if (dto.name !== undefined) asset.name = dto.name;
      if (dto.base_price !== undefined) asset.base_price = dto.base_price;
      if (dto.currency !== undefined) asset.currency = dto.currency;
      if (dto.market_category_id !== undefined)
        asset.market_category_id = dto.market_category_id;
      if (dto.asset_type !== undefined) asset.asset_type = dto.asset_type;

      await queryRunner.manager.save(Asset, asset);

      // 3. Ažuriranje specifičnog entiteta (Vehicle / Property)
      if (asset.asset_type === AssetType.VEHICLE && dto.vehicle) {
        let vehicle = asset.vehicle;
        if (!vehicle) {
          vehicle = queryRunner.manager.create(Vehicle, { asset_id: id });
        }
        if (dto.vehicle.make !== undefined) vehicle.make = dto.vehicle.make;
        if (dto.vehicle.model !== undefined) vehicle.model = dto.vehicle.model;
        if (dto.vehicle.production_year !== undefined)
          vehicle.production_year = dto.vehicle.production_year;
        if (dto.vehicle.fuel_type !== undefined)
          vehicle.fuel_type = dto.vehicle.fuel_type;
        if (dto.vehicle.body_type !== undefined)
          vehicle.body_type = dto.vehicle.body_type;

        await queryRunner.manager.save(Vehicle, vehicle);

        const currentMake = vehicle.make;
        const currentModel = vehicle.model;
        if (currentMake || currentModel) {
          asset.name = `${currentMake || ''} ${currentModel || ''}`.trim();
          await queryRunner.manager.save(Asset, asset);
        }
      } else if (asset.asset_type === AssetType.PROPERTY && dto.property) {
        let property = asset.property;
        if (!property) {
          property = queryRunner.manager.create(Property, { asset_id: id });
        }
        if (dto.property.sq_meters !== undefined)
          property.sq_meters = dto.property.sq_meters;
        if (dto.property.location_zone !== undefined)
          property.location_zone = dto.property.location_zone;
        if (dto.property.estimated_monthly_rent !== undefined)
          property.estimated_monthly_rent = dto.property.estimated_monthly_rent;
        if (dto.property.annual_property_tax !== undefined)
          property.annual_property_tax = dto.property.annual_property_tax;

        await queryRunner.manager.save(Property, property);
      }

      // 4. Sinhronizacija AssetFeatures (karakteristika)
      if (dto.assetFeatures !== undefined) {
        const existingFeatures = asset.assetFeatures || [];
        const incomingFeatures = dto.assetFeatures;

        const toDeleteFeatures = existingFeatures.filter(
          (ef) =>
            !incomingFeatures.some((inc) => inc.feature_id === ef.feature_id),
        );
        if (toDeleteFeatures.length > 0) {
          await queryRunner.manager.remove(AssetFeature, toDeleteFeatures);
        }

        for (const inc of incomingFeatures) {
          let assetFeature = existingFeatures.find(
            (ef) => ef.feature_id === inc.feature_id,
          );
          if (assetFeature) {
            assetFeature.price_impact = inc.price_impact;
          } else {
            assetFeature = queryRunner.manager.create(AssetFeature, {
              asset_id: id,
              feature_id: inc.feature_id,
              price_impact: inc.price_impact,
            });
          }
          await queryRunner.manager.save(AssetFeature, assetFeature);
        }
      }

      // 5. Sinhronizacija Maintenances (održavanja)
      if (dto.maintenances !== undefined) {
        const existingMaintenances = asset.maintenances || [];
        const incomingMaintenances = dto.maintenances;

        const incomingIds = incomingMaintenances
          .map((m) => m.id)
          .filter((mId): mId is string => !!mId && !mId.startsWith('temp-'));

        const toDeleteMaintenances = existingMaintenances.filter(
          (em) => !incomingIds.includes(em.id),
        );
        if (toDeleteMaintenances.length > 0) {
          await queryRunner.manager.remove(
            AssetMaintenance,
            toDeleteMaintenances,
          );
        }

        for (const inc of incomingMaintenances) {
          if (inc.id && !inc.id.startsWith('temp-')) {
            const existingM = existingMaintenances.find(
              (em) => em.id === inc.id,
            );
            if (existingM) {
              existingM.maintenance_type_id = inc.maintenance_type_id;
              existingM.frequency_months = inc.frequency_months;
              existingM.estimated_cost = inc.estimated_cost;
              await queryRunner.manager.save(AssetMaintenance, existingM);
            }
          } else {
            const newM = queryRunner.manager.create(AssetMaintenance, {
              asset_id: id,
              maintenance_type_id: inc.maintenance_type_id,
              frequency_months: inc.frequency_months,
              estimated_cost: inc.estimated_cost,
            });
            await queryRunner.manager.save(AssetMaintenance, newM);
          }
        }
      }

      // 6. Sinhronizacija Insurances (osiguranja)
      if (dto.insurances !== undefined) {
        const existingInsurances = asset.insurances || [];
        const incomingInsurances = dto.insurances;

        const incomingIds = incomingInsurances
          .map((i) => i.id)
          .filter((iId): iId is string => !!iId && !iId.startsWith('temp-'));

        const toDeleteInsurances = existingInsurances.filter(
          (ei) => !incomingIds.includes(ei.id),
        );
        if (toDeleteInsurances.length > 0) {
          await queryRunner.manager.remove(Insurance, toDeleteInsurances);
        }

        for (const inc of incomingInsurances) {
          if (inc.id && !inc.id.startsWith('temp-')) {
            const existingI = existingInsurances.find((ei) => ei.id === inc.id);
            if (existingI) {
              existingI.insurance_type = inc.insurance_type;
              existingI.annual_premium = inc.annual_premium;
              await queryRunner.manager.save(Insurance, existingI);
            }
          } else {
            const newI = queryRunner.manager.create(Insurance, {
              asset_id: id,
              insurance_type: inc.insurance_type,
              annual_premium: inc.annual_premium,
            });
            await queryRunner.manager.save(Insurance, newI);
          }
        }
      }

      await queryRunner.commitTransaction();

      // Pozivamo naš već izvučeni handler da vrati kompletne detalje
      return this.getAssetDetailsHandler.execute(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
