import {
  IsOptional,
  IsEnum,
  IsNumber,
  IsString,
  IsInt,
  IsIn,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { AssetType } from './asset.entity';
import { BodyType, FuelType } from './vehicles.entity';

/** `?x=a` stiže kao string, a `?x=a&x=b` kao niz. */
const toArray = ({ value }: { value: unknown }): unknown[] | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  return Array.isArray(value) ? (value as unknown[]) : [value];
};

export class GetAssetsFilterDto {
  @IsOptional() @IsEnum(AssetType) type?: AssetType;
  @IsOptional() @Type(() => Number) @IsNumber() minPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxPrice?: number;
  @IsOptional() @IsString() currency?: string;

  /** Marka i model u jednom polju, npr. `bmw x5`. */
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() make?: string;
  @IsOptional() @IsString() model?: string;
  @IsOptional() @Type(() => Number) @IsInt() minYear?: number;
  @IsOptional() @Type(() => Number) @IsInt() maxYear?: number;

  @IsOptional()
  @IsEnum(FuelType, { each: true })
  @Transform(({ value }: { value: unknown }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (Array.isArray(value)) return value as FuelType[];
    if (typeof value === 'string') return [value] as FuelType[];
    return undefined;
  })
  fuelTypes?: FuelType[];

  @IsOptional()
  @IsEnum(BodyType, { each: true, message: 'Nepoznata karoserija vozila.' })
  @Transform(toArray)
  bodyTypes?: BodyType[];

  @IsOptional() @Type(() => Number) @IsNumber() minSqMeters?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxSqMeters?: number;
  @IsOptional() @IsString() locationZone?: string;
  @IsOptional() @Type(() => Number) @IsNumber() minRent?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxRent?: number;
  @IsOptional() @Type(() => Number) @IsNumber() minTax?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxTax?: number;
  @IsOptional() @Type(() => Number) @IsInt() minYearBuilt?: number;
  @IsOptional() @Type(() => Number) @IsInt() maxYearBuilt?: number;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsNumber() per_page?: number = 10;
  @IsOptional() @IsString() sortBy?: string;
  @IsOptional() @IsIn(['ASC', 'DESC']) sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
