import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { RegisterAdminHandler } from './register-admin.handler';
import { CreateUserDto } from '../../dto/create-user.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/entities/user.entity';

@Controller('users')
export class RegisterAdminController {
  constructor(private readonly registerAdminHandler: RegisterAdminHandler) {}

  @Post('register/admin')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: CreateUserDto) {
    return this.registerAdminHandler.execute({ ...dto, role: UserRole.ADMIN });
  }
}
