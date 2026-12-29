import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { CreatePortfolioCompositionDto } from 'src/modules/portfolios/features/createPortfolio/dtos/create-portfolio-composition.dto';

export class PreviewPortfolioDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CreatePortfolioCompositionDto)
  compositions!: CreatePortfolioCompositionDto[];
}
