import { IsNotEmpty, IsString } from 'class-validator';

export class ConfirmEmailDto {
  @IsString()
  @IsNotEmpty({ message: 'Link nije potpun. Otvorite ga ponovo iz emaila.' })
  token!: string;
}
