import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { RegisterBusinessHandler } from './register-business.handler';
import { Public } from 'src/modules/auth/decorators/public.decorator';
import { CreateUserDto } from '../../dto/create-user.dto';
import { CreateBusinessProfileDto } from './register-business.dto';
import { UserRole } from 'src/common/entities/user.entity';

@Controller('users')
export class RegisterBusinessController {
  constructor(
    private readonly registerBusinessHandler: RegisterBusinessHandler,
  ) {}

  @Public()
  @Post('register/business')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body('user') userData: CreateUserDto,
    @Body('profile') profileData: CreateBusinessProfileDto,
  ) {
    // Role is fixed server-side; never trust a role sent by the client.
    return this.registerBusinessHandler.execute(
      { ...userData, role: UserRole.BUSINESS },
      profileData,
    );
  }
}
