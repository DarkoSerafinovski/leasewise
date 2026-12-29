import { Injectable } from '@nestjs/common';
import { AssetFeature } from 'src/common/entities/asset-feature-entity';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { Property } from 'src/common/entities/property.entity';
import { Vehicle } from 'src/common/entities/vehicles.entity';
import { AssetMaintenance } from 'src/common/entities/asset-maintenance.entity';
import { Insurance } from 'src/common/entities/insurance.entity';
import { DataSource } from 'typeorm';
import { CreateAssetDto } from './dtos/create-asset.dto';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class CreateAssetHandler {
  constructor(private readonly dataSource: DataSource) {}

  async execute(dto: CreateAssetDto) {
    if (dto.asset_type === AssetType.VEHICLE && !dto.vehicle) {
      throw new BusinessValidationException(
        'Za tip imovine VOZILO obavezno je uneti podatke o vozilu.',
      );
    }
    if (dto.asset_type === AssetType.PROPERTY && !dto.property) {
      throw new BusinessValidationException(
        'Za tip imovine NEKRETNINA obavezno je uneti podatke o nekretnini.',
      );
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Kreiranje osnovnog Asset-a
      const asset = queryRunner.manager.create(Asset, {
        name: dto.name,
        base_price: dto.base_price,
        currency: dto.currency,
        market_category_id: dto.market_category_id,
        asset_type: dto.asset_type,
      });
      const savedAsset = await queryRunner.manager.save(Asset, asset);
      const id = savedAsset.id;

      // 2. Kreiranje specifičnog entiteta (Vehicle / Property)
      if (savedAsset.asset_type === AssetType.VEHICLE && dto.vehicle) {
        const vehicle = queryRunner.manager.create(Vehicle, {
          asset_id: id,
          make: dto.vehicle.make,
          model: dto.vehicle.model,
          production_year: dto.vehicle.production_year,
          fuel_type: dto.vehicle.fuel_type,
          body_type: dto.vehicle.body_type,
        });
        await queryRunner.manager.save(Vehicle, vehicle);

        const currentMake = vehicle.make;
        const currentModel = vehicle.model;
        if (!savedAsset.name && (currentMake || currentModel)) {
          savedAsset.name = `${currentMake || ''} ${currentModel || ''}`.trim();
          await queryRunner.manager.save(Asset, savedAsset);
        }
      } else if (savedAsset.asset_type === AssetType.PROPERTY && dto.property) {
        const property = queryRunner.manager.create(Property, {
          asset_id: id,
          sq_meters: dto.property.sq_meters,
          location_zone: dto.property.location_zone,
          estimated_monthly_rent: dto.property.estimated_monthly_rent,
          annual_property_tax: dto.property.annual_property_tax,
        });
        await queryRunner.manager.save(Property, property);
      }

      // 3. Upis AssetFeatures
      if (dto.assetFeatures && dto.assetFeatures.length > 0) {
        for (const inc of dto.assetFeatures) {
          const assetFeature = queryRunner.manager.create(AssetFeature, {
            asset_id: id,
            feature_id: inc.feature_id,
            price_impact: inc.price_impact,
          });
          await queryRunner.manager.save(AssetFeature, assetFeature);
        }
      }

      // 4. Upis Maintenances
      if (dto.maintenances && dto.maintenances.length > 0) {
        for (const inc of dto.maintenances) {
          const newM = queryRunner.manager.create(AssetMaintenance, {
            asset_id: id,
            maintenance_type_id: inc.maintenance_type_id,
            frequency_months: inc.frequency_months,
            estimated_cost: inc.estimated_cost,
          });
          await queryRunner.manager.save(AssetMaintenance, newM);
        }
      }

      // 5. Upis Insurances
      if (dto.insurances && dto.insurances.length > 0) {
        for (const inc of dto.insurances) {
          const newI = queryRunner.manager.create(Insurance, {
            asset_id: id,
            insurance_type: inc.insurance_type,
            annual_premium: inc.annual_premium,
          });
          await queryRunner.manager.save(Insurance, newI);
        }
      }

      await queryRunner.commitTransaction();

      // Ovde vraćamo rezultat. Pošto nam treba getAssetDetails,
      // njega ćemo takođe izvući u poseban feature folder ubrzo!
      return { id, message: 'Asset successfully created' };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
