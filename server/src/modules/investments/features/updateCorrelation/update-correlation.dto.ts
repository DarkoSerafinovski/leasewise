import { IsNumber, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateCorrelationDto {
  @Type(() => Number) // <--- Ovo konvertuje string u broj pre validacije
  @IsNumber(
    {},
    {
      message:
        'coefficient must be a number conforming to the specified constraints',
    },
  )
  @Min(-1, { message: 'coefficient must not be less than -1' })
  @Max(1, { message: 'coefficient must not be greater than 1' })
  correlation_coefficient!: number;
}
