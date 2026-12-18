// server/src/database/seeds/simulation.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { Simulation } from '../../common/entities/simulation.entity';
import { User } from '../../common/entities/user.entity';
import { InvestmentPortfolio } from '../../common/entities/investment-portfolio.entity';
import { faker } from '@faker-js/faker';
import { Asset } from '../../common/entities/asset.entity';
import { FinancialProduct } from '../../common/entities/financial-product.entity';
import { SimulationTypeEnum } from 'src/modules/simulations/dto/create-simulation.dto';

export default class SimulationSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const simRepo = dataSource.getRepository(Simulation);

    const users = await dataSource.getRepository(User).find();
    const assets = await dataSource.getRepository(Asset).find();
    const products = await dataSource.getRepository(FinancialProduct).find();
    const portfolios = await dataSource
      .getRepository(InvestmentPortfolio)
      .find();

    if (users.length === 0 || assets.length === 0 || products.length === 0)
      return;

    for (const user of users) {
      for (let i = 0; i < 2; i++) {
        const randomAsset = faker.helpers.arrayElement(assets);
        const randomProduct = faker.helpers.arrayElement(products);
        const randomPortfolio = faker.helpers.arrayElement(portfolios);

        // Nasumično biramo tip simulacije (npr. 50-50 šansa)
        const simulationType = faker.helpers.arrayElement([
          SimulationTypeEnum.FINANCED,
          SimulationTypeEnum.SELF_FUNDING,
        ]);

        const simulation = simRepo.create({
          user_id: user.id,
          asset_id: randomAsset.id,
          financial_product_id: randomProduct.id,
          portfolio_id: randomPortfolio?.id,
          down_payment_pct: faker.number.float({
            min: 10,
            max: 40,
            fractionDigits: 2,
          }),
          loanTermMonths: faker.number.int({ min: 12, max: 84 }),
          simulationType: simulationType,
        });

        await simRepo.save(simulation);
      }
    }

    console.log('SimulationSeeder: Seeded simulations successfully.');
  }
}
