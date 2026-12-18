import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './login.dto';
import { FindOneByEmailHandler } from 'src/modules/users/features/findOneByEmail/find-one-by-email.handler';

@Injectable()
export class LoginHandler {
  constructor(
    private readonly findOneByEmailHandler: FindOneByEmailHandler,
    private readonly jwtService: JwtService,
  ) {}

  async execute(dto: LoginDto) {
    const { email, password } = dto;
    const user = await this.findOneByEmailHandler.execute(email);

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new UnauthorizedException('Pogrešan email ili lozinka.');
    }

    const displayName = user.individualProfile
      ? `${user.individualProfile.first_name} ${user.individualProfile.last_name}`
      : user.businessProfile?.company_name || 'Korisnik';

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: displayName,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: displayName,
      },
    };
  }
}
