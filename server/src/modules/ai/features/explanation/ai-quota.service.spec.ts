import type { ConfigService } from '@nestjs/config';
import type { Repository } from 'typeorm';
import type { AiUsage } from 'src/common/entities/ai-usage.entity';
import { AiQuotaService, getMonths } from './ai-quota.service';

function setup(limit: number, used: number | null = null) {
  const query = jest.fn().mockResolvedValue([{ count: 1 }]);
  const repo = {
    query,
    findOneBy: jest
      .fn()
      .mockResolvedValue(used === null ? null : { count: used }),
  } as unknown as Repository<AiUsage>;
  const config = { getOrThrow: () => limit } as unknown as ConfigService;
  return { quota: new AiQuotaService(repo, config), query };
}

describe('AiQuotaService', () => {
  it.each([
    ['2026-12-30T12:00:00Z', '2026-12-01', '2027-01-01'],
    // U Beogradu je već februar.
    ['2027-01-31T23:30:00Z', '2027-02-01', '2027-03-01'],
  ])('mesec za %s je %s, a nov broj stiže %s', (now, current, next) => {
    expect(getMonths(new Date(now))).toEqual({ current, next });
  });

  it.each([
    [null, 5],
    [2, 3],
    // Limit je u međuvremenu smanjen.
    [9, 0],
  ])('posle %s iskorišćenih ostaje %i', async (used, remaining) => {
    await expect(setup(5, used).quota.find('u1')).resolves.toMatchObject({
      limit: 5,
      remaining,
    });
  });

  it('zauzima samo dok broj nije potrošen', async () => {
    const { quota, query } = setup(5);
    await expect(quota.reserve('u1')).resolves.toBe(getMonths().current);
    query.mockResolvedValue([]);
    await expect(quota.reserve('u1')).resolves.toBeNull();
  });

  it('limit 0 isključuje AI', async () => {
    const { quota, query } = setup(0);
    await expect(quota.reserve('u1')).resolves.toBeNull();
    expect(query).not.toHaveBeenCalled();
  });
});
