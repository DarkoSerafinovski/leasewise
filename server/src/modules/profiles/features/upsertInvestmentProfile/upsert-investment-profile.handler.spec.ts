import type { Repository } from 'typeorm';
import type { ExperienceLevel } from 'src/common/entities/experience-levels.entity';
import type { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import type { RiskTolerance } from 'src/common/entities/risk-tolerances.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { UpsertInvestmentProfileHandler } from './upsert-investment-profile.handler';

const risks = [
  { id: 1, max_risk_score: 0.25 },
  { id: 2, max_risk_score: 0.5 },
  { id: 3, max_risk_score: 0.75 },
];
const experiences = [
  { id: 10, access_level: 1 },
  { id: 20, access_level: 2 },
];
const answers = {
  lossReaction: 1,
  outcomeRange: 1,
  horizon: 1,
  lossCapacity: 2,
  experience: 0,
};

function setup(existing: object | null, riskLevels: object[] = risks) {
  const save = jest.fn();
  const handler = new UpsertInvestmentProfileHandler(
    {
      find: jest.fn().mockResolvedValue(riskLevels),
    } as unknown as Repository<RiskTolerance>,
    {
      find: jest.fn().mockResolvedValue(experiences),
    } as unknown as Repository<ExperienceLevel>,
    {
      findOne: jest.fn().mockResolvedValue(existing),
      create: jest.fn((value: object) => value),
      save,
    } as unknown as Repository<InvestmentProfile>,
  );
  return { handler, save };
}

describe('UpsertInvestmentProfileHandler', () => {
  it('iz odgovora određuje nivoe i čuva ih ulogovanom korisniku', async () => {
    const { handler, save } = setup(null);
    const result = await handler.execute('user-1', answers);
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 'user-1',
        risk_tolerance_id: 2,
        experience_level_id: 10,
        horizon: 1,
        loss_capacity: 2,
      }),
    );
    expect(result.risk_tolerance).toBe(risks[1]);
    expect(result.horizonMonths).toBe(36);
    expect(result.renewalReason).toBeNull();
  });

  it('ponovljen upitnik menja postojeći profil', async () => {
    const { handler, save } = setup({ id: 'p-1', risk_tolerance_id: 3 });
    await handler.execute('user-1', { ...answers, horizon: 0 });
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'p-1', risk_tolerance_id: 1 }),
    );
  });

  it('bez nivoa u bazi vraća 404', async () => {
    await expect(
      setup(null, []).handler.execute('user-1', answers),
    ).rejects.toBeInstanceOf(EntityNotFoundException);
  });
});
