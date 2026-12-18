import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../../../common/entities/user.entity';
import { CreateUserDto } from '../../dto/create-user.dto';

@Injectable()
export class RegisterAdminHandler {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async execute(userData: CreateUserDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(userData.password_hash, salt);

      const user = this.userRepo.create({
        ...userData,
        password_hash: hashedPassword,
      });
      const savedUser = await queryRunner.manager.save<User>(user);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password_hash, ...userWithoutPassword } = savedUser;

      await queryRunner.commitTransaction();
      return userWithoutPassword;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
