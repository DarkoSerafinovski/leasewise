import { Transform } from 'class-transformer';
import { IsEmail, IsString, IsUUID, Length, ValidateIf } from 'class-validator';

/** Tačno jedno: postojeća kuća ili naziv salona (proverava handler). */
export class CreatePartnerDto {
  @IsEmail({}, { message: 'Unesite ispravnu email adresu.' })
  email!: string;

  @ValidateIf((dto: CreatePartnerDto) => dto.salon_name === undefined)
  @IsUUID(undefined, { message: 'Izaberite kuću.' })
  provider_id?: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @ValidateIf((dto: CreatePartnerDto) => dto.salon_name !== undefined)
  @IsString()
  @Length(2, 100, { message: 'Naziv salona mora imati od 2 do 100 znakova.' })
  salon_name?: string;
}
