import { IsEmail } from 'class-validator';

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Morate uneti ispravnu email adresu' })
  email!: string;
}
