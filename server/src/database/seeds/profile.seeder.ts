import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { User, UserRole } from '../../common/entities/user.entity';
import { IndividualProfile } from 'src/common/entities/individual-profile.entity';
import { BusinessProfile } from 'src/common/entities/business-profile.entity';
import { getPibCheckDigit } from 'src/common/identifiers/pib';
import { faker } from '@faker-js/faker';

export default class ProfileSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const userRepository = dataSource.getRepository(User);
    const individualRepo = dataSource.getRepository(IndividualProfile);
    const businessRepo = dataSource.getRepository(BusinessProfile);

    // Uzimamo sve usere kojima treba profil (INDIVIDUAL i BUSINESS)
    const users = await userRepository.find();

    for (const user of users) {
      if (user.role === UserRole.INDIVIDUAL) {
        const profile = individualRepo.create({
          user_id: user.id,
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          employment_status: 'employed',
          // U evrima, kao cene imovine i rate (DTI ih poredi bez preračunavanja).
          monthly_net_income: faker.number.int({ min: 800, max: 2500 }),
          external_monthly_debt: 0,
        });
        await individualRepo.save(profile);
      } else if (user.role === UserRole.BUSINESS) {
        const firstEight = String(
          faker.number.int({ min: 10_000_001, max: 99_999_999 }),
        );
        const profile = businessRepo.create({
          user_id: user.id,
          company_name: faker.company.name(),
          pib: firstEight + String(getPibCheckDigit(firstEight)),
          registration_number: faker.string.numeric(8),
          annual_revenue: faker.number.int({ min: 1000000, max: 10000000 }),
          ebitda: faker.number.int({ min: 100000, max: 500000 }),
          founded_date: faker.date.past({ years: 10 }),
        });
        await businessRepo.save(profile);
      }
    }
    console.log(
      'ProfileSeeder: Profiles created for individual and business users.',
    );
  }
}
