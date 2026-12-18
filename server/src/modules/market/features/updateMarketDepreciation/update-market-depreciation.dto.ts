import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class UpdateMarketDepreciationDto {
  @IsOptional()
  @IsString({ message: 'Naziv kategorije mora biti tekst.' })
  @IsNotEmpty({ message: 'Naziv kategorije ne može biti prazan.' })
  category_name?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Procenat za prvu godinu mora biti broj.' })
  @Min(0, { message: 'Procenat ne može biti manji od 0.' })
  @Max(1, { message: 'Procenat ne može biti veći od 1.' })
  year_1_pct?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Godišnji prosečni procenat mora biti broj.' })
  @Min(0, { message: 'Procenat ne može biti manji od 0.' })
  @Max(1, { message: 'Procenat ne može biti veći od 1.' })
  annual_avg_pct?: number;

  @IsOptional()
  @IsBoolean({ message: 'Polje is_appreciation mora biti boolean.' })
  is_appreciation?: boolean;
}
