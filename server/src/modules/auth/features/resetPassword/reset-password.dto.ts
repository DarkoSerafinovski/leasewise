import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Link nije potpun. Otvorite ga ponovo iz emaila.' })
  token!: string;

  @IsString()
  @MinLength(8, { message: 'Lozinka mora imati najmanje 8 karaktera' })
  password!: string;
}
