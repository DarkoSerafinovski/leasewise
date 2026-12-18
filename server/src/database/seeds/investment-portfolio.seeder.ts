// server/src/database/seeds/investment-portfolio.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { User } from '../../common/entities/user.entity';
import { faker } from '@faker-js/faker';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';

export default class InvestmentPortfolioSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const portfolioRepo = dataSource.getRepository(InvestmentPortfolio);
    const userRepo = dataSource.getRepository(User);

    const users = await userRepo.find();

    for (const user of users) {
      const count = faker.number.int({ min: 1, max: 2 });

      for (let i = 0; i < count; i++) {
        const portfolio = portfolioRepo.create({
          name: faker.finance.accountName(),
          is_active: true,
          currency: 'EUR',
          user: user,
        });

        await portfolioRepo.save(portfolio);
      }
    }

    console.log(
      'InvestmentPortfolioSeeder: Seeded investment portfolios for users.',
    );
  }
}
