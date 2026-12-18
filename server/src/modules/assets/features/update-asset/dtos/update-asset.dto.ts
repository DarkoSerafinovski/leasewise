import {
  IsOptional,
  IsString,
  IsNumber,
  ValidateNested,
  IsArray,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AssetType } from 'src/common/entities/asset.entity';
import { UpdatePropertyDto } from './update-property.dto';
import { UpdateVehicleDto } from './update-vehicle.dto';
import { UpdateAssetFeatureDto } from './update-asset-feature.dto';
import { UpdateMaintenanceDto } from './update-maintenance.dto';
import { UpdateInsuranceDto } from './update-insurance.dto';

export class UpdateAssetDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  base_price?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsEnum(AssetType)
  asset_type?: AssetType;

  @IsOptional()
  @IsNumber()
  market_category_id?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdatePropertyDto)
  property?: UpdatePropertyDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateVehicleDto)
  vehicle?: UpdateVehicleDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateAssetFeatureDto)
  assetFeatures?: UpdateAssetFeatureDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateMaintenanceDto)
  maintenances?: UpdateMaintenanceDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateInsuranceDto)
  insurances?: UpdateInsuranceDto[];
}
