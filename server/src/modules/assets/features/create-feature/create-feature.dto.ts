import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { FeatureCategory } from 'src/common/entities/features.entity';

export class CreateFeatureDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(FeatureCategory)
  category!: FeatureCategory;
}
