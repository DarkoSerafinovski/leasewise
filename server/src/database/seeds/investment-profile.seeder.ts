// server/src/database/seeds/investment-profile.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { User } from '../../common/entities/user.entity';
import { ExperienceLevel } from 'src/common/entities/experience-levels.entity';
import { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';
import { faker } from '@faker-js/faker';

export default class InvestmentProfileSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const profileRepo = dataSource.getRepository(InvestmentProfile);
    const userRepo = dataSource.getRepository(User);
    const expRepo = dataSource.getRepository(ExperienceLevel);
    const riskRepo = dataSource.getRepository(RiskTolerance);

    const users = await userRepo.find();
    const expLevels = await expRepo.find();
    const riskLevels = await riskRepo.find();

    for (const user of users) {
      const randomExp = faker.helpers.arrayElement(expLevels);
      const randomRisk = faker.helpers.arrayElement(riskLevels);

      const profile = profileRepo.create({
        user_id: user.id,
        experience_level_id: randomExp.id,
        risk_tolerance_id: randomRisk.id,
        preferred_asset_classes: faker.helpers.arrayElements(
          ['Akcije', 'Obveznice', 'Kriptovalute', 'Nekretnine'],
          2,
        ),
        last_test_date: faker.date.past(),
      });

      await profileRepo.save(profile);
    }
    console.log('InvestmentProfileSeeder: Seeded investment profiles.');
  }
}
