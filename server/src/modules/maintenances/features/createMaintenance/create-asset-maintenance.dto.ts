import { IsNotEmpty, IsNumber, IsUUID, Min } from 'class-validator';

export class CreateAssetMaintenanceDto {
  @IsUUID('4', { message: 'Asset ID mora biti validan UUID.' })
  @IsNotEmpty({ message: 'Asset ID je obavezan.' })
  asset_id!: string;

  @IsNumber({}, { message: 'ID tipa održavanja mora biti broj.' })
  @IsNotEmpty({ message: 'ID tipa održavanja je obavezan.' })
  maintenance_type_id!: number;

  @IsNumber({}, { message: 'Učestalost u mesecima mora biti broj.' })
  @Min(1, { message: 'Učestalost mora biti najmanje 1 mesec.' })
  frequency_months!: number;

  @IsNumber({}, { message: 'Procenjena cena mora biti broj.' })
  @Min(0, { message: 'Cena ne može biti negativna.' })
  estimated_cost!: number;
}
