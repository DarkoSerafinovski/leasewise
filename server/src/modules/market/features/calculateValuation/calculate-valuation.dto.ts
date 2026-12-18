import { IsNotEmpty, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CalculateValuationDto {
  @IsNotEmpty({ message: 'Ciljna godina je obavezna.' })
  @Type(() => Number)
  @IsNumber({}, { message: 'Godina mora biti broj.' })
  targetYear!: number;
}
