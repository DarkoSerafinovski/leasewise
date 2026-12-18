// server/src/database/seeds/self-funding-program.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { Simulation } from '../../common/entities/simulation.entity';
import { SelfFundingProgram } from '../../common/entities/self-funding-program.entity';
import { SimulationTypeEnum } from '../../modules/simulations/dto/create-simulation.dto';

export default class SelfFundingProgramSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const simulationRepo = dataSource.getRepository(Simulation);
    const programRepo = dataSource.getRepository(SelfFundingProgram);

    // Dohvatamo samo simulacije koje su tipa 'SELF_FUNDING'
    const simulations = await simulationRepo.find({
      where: { simulationType: SimulationTypeEnum.SELF_FUNDING },
    });

    for (const simulation of simulations) {
      // Nasumično određujemo da li je program uspelan (održiv) ili je pufere potrošio
      const isFullySelfSustained = faker.datatype.boolean();

      // Ako nije u potpunosti samoodrživ, postavljamo u kom mesecu je bufer presušio
      const depletedMonth = isFullySelfSustained
        ? null
        : faker.number.int({ min: 12, max: simulation.loanTermMonths || 60 });

      const program = programRepo.create({
        simulation: simulation, // ili simulationId: simulation.id ako je tako definisana strana ključa
        bufferMonths: faker.number.int({ min: 3, max: 24 }),
        bufferValue: faker.number.float({
          min: 1000,
          max: 15000,
          fractionDigits: 2,
        }),
        isFullySelfSustained,
        depletedMonth,
      });

      await programRepo.save(program);
    }

    console.log(
      'SelfFundingProgramSeeder: Seeded self-funding programs successfully.',
    );
  }
}
