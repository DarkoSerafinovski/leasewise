import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Unesite trenutnu lozinku' })
  currentPassword!: string;

  @IsString()
  @MinLength(8, { message: 'Nova lozinka mora imati najmanje 8 karaktera' })
  newPassword!: string;
}
