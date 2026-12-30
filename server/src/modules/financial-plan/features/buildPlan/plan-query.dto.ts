import { IsOptional, IsUUID } from 'class-validator';

export class PlanQueryDto {
  /** Bez nje plan sadrži samo sadašnje stanje i praćena finansiranja. */
  @IsOptional()
  @IsUUID(undefined, { message: 'Simulacija nije ispravno izabrana.' })
  simulationId?: string;
}
