import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { CreatePortfolioCompositionDto } from './create-portfolio-composition.dto';

export class CreateInvestmentPortfolioDto {
  @IsString()
  name!: string;

  @IsBoolean()
  @IsOptional()
  is_active?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePortfolioCompositionDto)
  compositions!: CreatePortfolioCompositionDto[];
}
