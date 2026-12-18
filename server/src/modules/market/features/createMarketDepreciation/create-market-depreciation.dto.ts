import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateMarketDepreciationDto {
  @IsString({ message: 'Naziv kategorije mora biti tekst.' })
  @IsNotEmpty({ message: 'Naziv kategorije je obavezan.' })
  category_name!: string;

  @IsNumber({}, { message: 'Procenat za prvu godinu mora biti broj.' })
  @Min(0, { message: 'Procenat ne može biti manji od 0.' })
  @Max(1, { message: 'Procenat ne može biti veći od 1.' })
  year_1_pct!: number;

  @IsNumber({}, { message: 'Godišnji prosečni procenat mora biti broj.' })
  @Min(0, { message: 'Procenat ne može biti manji od 0.' })
  @Max(1, { message: 'Procenat ne može biti veći od 1.' })
  annual_avg_pct!: number;

  @IsBoolean({ message: 'Polje is_appreciation mora biti boolean.' })
  is_appreciation!: boolean;
}
