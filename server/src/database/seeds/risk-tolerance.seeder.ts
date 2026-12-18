// server/src/database/seeds/risk-tolerance.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';

export default class RiskToleranceSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(RiskTolerance);

    const levels = [
      {
        name: 'Konzervativan',
        max_risk_score: 0.25,
        description: 'Minimalan rizik, fokus na očuvanje kapitala.',
      },
      {
        name: 'Umeren',
        max_risk_score: 0.5,
        description: 'Balans između rizika i prinosa.',
      },
      {
        name: 'Agresivan',
        max_risk_score: 0.75,
        description: 'Viši rizik za potencijalno veći prinos.',
      },
      {
        name: 'Spekulativan',
        max_risk_score: 1,
        description: 'Maksimalan rizik, visoka volatilnost.',
      },
    ];

    await repository.upsert(levels, ['name']);

    console.log('RiskToleranceSeeder: Seeded risk tolerances.');
  }
}
