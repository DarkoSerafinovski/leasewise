import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateMaintenanceTypeDto {
  @IsOptional()
  @IsString({ message: 'Naziv tipa održavanja mora biti tekst.' })
  @IsNotEmpty({ message: 'Naziv tipa održavanja ne može biti prazan.' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Opis mora biti tekst.' })
  description?: string;
}
