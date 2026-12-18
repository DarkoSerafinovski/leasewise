import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { Public } from 'src/modules/auth/decorators/public.decorator';
import { CreateIndividualProfileDto } from './register-individual.dto';
import { CreateUserDto } from '../../dto/create-user.dto';
import { RegisterIndividualHandler } from './register-individual.handler';

@Controller('users')
export class RegisterIndividualController {
  constructor(
    private readonly registerIndividualHandler: RegisterIndividualHandler,
  ) {}

  @Public()
  @Post('register/individual')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body('user') userData: CreateUserDto,
    @Body('profile') profileData: CreateIndividualProfileDto,
  ) {
    return this.registerIndividualHandler.execute(userData, profileData);
  }
}
