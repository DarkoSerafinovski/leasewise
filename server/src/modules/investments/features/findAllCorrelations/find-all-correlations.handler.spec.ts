import { Repository } from 'typeorm';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import {
  CorrelationSort,
  FindAllCorrelationsHandler,
} from './find-all-correlations.handler';

describe('FindAllCorrelationsHandler', () => {
  const setup = () => {
    const findAndCount = jest.fn().mockResolvedValue([[], 25]);
    const handler = new FindAllCorrelationsHandler({
      findAndCount,
    } as unknown as Repository<MarketCorrelation>);
    return { handler, findAndCount };
  };

  it('bez filtera vraća sve korelacije, po stranama', async () => {
    const { handler, findAndCount } = setup();
    const result = await handler.execute(2, 10);
    expect(findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({ where: {}, take: 10, skip: 10 }),
    );
    expect(result).toMatchObject({ page: 2, lastPage: 3, total: 25 });
  });

  it('filter hvata instrument na obe strane para', async () => {
    const { handler, findAndCount } = setup();
    await handler.execute(1, 10, 'x');
    expect(findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: [{ instrument_a_id: 'x' }, { instrument_b_id: 'x' }],
      }),
    );
  });

  it('dva instrumenta traže samo njihov par, u oba smera', async () => {
    const { handler, findAndCount } = setup();
    await handler.execute(1, 10, 'x', 'y');
    expect(findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: [
          { instrument_a_id: 'x', instrument_b_id: 'y' },
          { instrument_b_id: 'x', instrument_a_id: 'y' },
        ],
      }),
    );
  });

  it('samo drugi instrument radi isto kao samo prvi', async () => {
    const { handler, findAndCount } = setup();
    await handler.execute(1, 10, undefined, 'y');
    expect(findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: [{ instrument_a_id: 'y' }, { instrument_b_id: 'y' }],
      }),
    );
  });

  it('ređa po koeficijentu kada je to traženo', async () => {
    const { handler, findAndCount } = setup();
    await handler.execute(1, 10, 'x', undefined, CorrelationSort.LOWEST);
    const [{ order }] = findAndCount.mock.calls[0] as [{ order: object }];
    expect(Object.entries(order)[0]).toEqual([
      'correlation_coefficient',
      'ASC',
    ]);
  });
});
