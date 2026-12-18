import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { Provider } from 'src/common/entities/provider.entity';

export default class ProviderSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Provider);

    const providers = [
      { name: 'OTP Banka', website: 'https://www.otpbanka.rs' },
      { name: 'Intesa Sanpaolo', website: 'https://www.bancaintesa.rs' },
      { name: 'Raiffeisen Bank', website: 'https://www.raiffeisenbank.rs' },
      { name: 'NLB Komercijalna Banka', website: 'https://www.nlbkb.rs' },
      { name: 'UniCredit Bank', website: 'https://www.unicreditbank.rs' },
    ];

    for (const p of providers) {
      await repository.upsert(
        {
          ...p,
          logo_url: faker.image.avatar(),
        },
        ['name'],
      );
    }

    console.log('ProviderSeeder: Seeded financial providers.');
  }
}
