import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { User, UserRole, AuthMethod } from '../../common/entities/user.entity';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcrypt';

export default class UserSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const userRepository = dataSource.getRepository(User);

    const hashedPassword = await bcrypt.hash('lozinka123', 10);

    const userData = [
      {
        email: 'admin@leasewise.com',
        password_hash: hashedPassword,
        auth_method: AuthMethod.PASSWORD,
        role: UserRole.ADMIN,
        isActive: true,
      },
      {
        email: 'individual@test.com',
        password_hash: hashedPassword,
        auth_method: AuthMethod.PASSWORD,
        role: UserRole.INDIVIDUAL,
        isActive: true,
      },
      {
        email: 'business@test.com',
        password_hash: hashedPassword,
        auth_method: AuthMethod.PASSWORD,
        role: UserRole.BUSINESS,
        isActive: true,
      },
    ];

    await userRepository.save(userRepository.create(userData));

    const fakeUsers = Array.from({ length: 10 }).map(() => ({
      email: faker.internet.email(),
      password_hash: hashedPassword,
      auth_method: AuthMethod.PASSWORD,
      role: faker.helpers.enumValue(UserRole),
      isActive: faker.datatype.boolean(),
    }));

    await userRepository.save(userRepository.create(fakeUsers));

    console.log('UserSeeder: 13 users created.');
  }
}
