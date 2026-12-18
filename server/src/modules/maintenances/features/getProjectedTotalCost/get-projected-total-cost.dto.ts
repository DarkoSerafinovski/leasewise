import { IsNotEmpty, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class GetProjectedTotalCostDto {
  @IsNotEmpty({ message: 'Broj godina je obavezan.' })
  @Type(() => Number)
  @IsNumber({}, { message: 'Broj godina mora biti broj.' })
  @Min(1, { message: 'Projekcija se mora raditi za najmanje 1 godinu.' })
  years!: number;
}
