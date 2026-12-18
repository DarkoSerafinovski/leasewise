import { IsEnum, IsBoolean, IsOptional, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { AssetType } from 'src/common/entities/asset.entity';
import { ProductType } from 'src/common/entities/financial-product.entity';

export class AdminProductFilterDto {
  @IsOptional()
  @IsEnum(ProductType)
  product_type?: ProductType;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsEnum(AssetType)
  asset_type?: AssetType;

  @IsOptional()
  @IsUUID()
  provider_id?: string;
}
