import {
  IsOptional,
  IsString,
  IsNumber,
  ValidateNested,
  IsArray,
  IsEnum,
  IsNotEmpty,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AssetType } from 'src/common/entities/asset.entity';
import { CreatePropertyDto } from './create-property.dto';
import { CreateVehicleDto } from './create-vehicle.dto';
import { CreateAssetFeatureDto } from './create-asset-feature.dto';
import { CreateMaintenanceDto } from './create-maintenance.dto';
import { CreateInsuranceDto } from './create-insurance.dto';

export class CreateAssetDto {
  @ValidateIf((o) => o.asset_type === AssetType.PROPERTY)
  @IsNotEmpty({ message: 'Naziv je obavezan za nekretnine.' })
  @IsString()
  name?: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  base_price!: number;

  @IsNotEmpty()
  @IsString()
  currency!: string;

  @IsNotEmpty()
  @IsEnum(AssetType)
  asset_type!: AssetType;

  @IsOptional()
  @IsNumber()
  market_category_id?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePropertyDto)
  property?: CreatePropertyDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateVehicleDto)
  vehicle?: CreateVehicleDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAssetFeatureDto)
  assetFeatures?: CreateAssetFeatureDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMaintenanceDto)
  maintenances?: CreateMaintenanceDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInsuranceDto)
  insurances?: CreateInsuranceDto[];
}
