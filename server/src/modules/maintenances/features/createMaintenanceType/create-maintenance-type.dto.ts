import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateMaintenanceTypeDto {
  @IsString({ message: 'Naziv tipa održavanja mora biti tekst.' })
  @IsNotEmpty({ message: 'Naziv tipa održavanja je obavezan.' })
  name!: string;

  @IsOptional()
  @IsString({ message: 'Opis mora biti tekst.' })
  description?: string;
}
