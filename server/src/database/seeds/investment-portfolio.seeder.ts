// server/src/database/seeds/investment-portfolio.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { User } from '../../common/entities/user.entity';
import { faker } from '@faker-js/faker';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import { PORTFOLIO_TEMPLATES } from './portfolio-templates.data';

export default class InvestmentPortfolioSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const portfolioRepo = dataSource.getRepository(InvestmentPortfolio);
    const userRepo = dataSource.getRepository(User);

    const users = await userRepo.find();

    for (const user of users) {
      const names = faker.helpers.arrayElements(
        Object.keys(PORTFOLIO_TEMPLATES),
        { min: 1, max: 2 },
      );

      for (const [i, name] of names.entries()) {
        const portfolio = portfolioRepo.create({
          name,
          // Najviše jedan aktivan portfolio po korisniku, kao u aplikaciji.
          is_active: i === 0,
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
