import { Repository } from 'typeorm';
import { Asset } from 'src/common/entities/asset.entity';
import { GetAssetsFilterDto } from 'src/common/entities/get-assets-filter.dto';
import { BodyType } from 'src/common/entities/vehicles.entity';
import { GetAssetsHandler } from './get-assets.handler';

describe('GetAssetsHandler: sortiranje i karoserija', () => {
  const run = async (filters: Partial<GetAssetsFilterDto>) => {
    const orderBy = jest.fn();
    const andWhere = jest.fn().mockReturnThis();
    const query = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      andWhere,
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      orderBy,
      getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
    };
    const repo = { createQueryBuilder: () => query };
    await new GetAssetsHandler(repo as unknown as Repository<Asset>).execute(
      filters,
    );
    return { orderBy, andWhere };
  };

  it('bez parametara sortira po ceni, jer assets nema created_at', async () => {
    const { orderBy } = await run({});
    expect(orderBy).toHaveBeenCalledWith('asset.base_price', 'DESC');
  });

  it('izabrano sortiranje ostaje isto', async () => {
    const { orderBy } = await run({ sortBy: 'make', sortOrder: 'ASC' });
    expect(orderBy).toHaveBeenCalledWith('vehicle.make', 'ASC');
  });

  it('jedno polje traži i po marki i po modelu, a razmaci se zanemaruju', async () => {
    expect((await run({ search: ' bmw x5 ' })).andWhere).toHaveBeenCalledWith(
      `CONCAT(vehicle.make, ' ', vehicle.model) ILIKE :search`,
      { search: '%bmw x5%' },
    );
    expect((await run({ search: '  ' })).andWhere).not.toHaveBeenCalled();
  });

  it('filtrira po više karoserija, a bez izbora ne filtrira', async () => {
    const bodyTypes = [BodyType.SUV, BodyType.WAGON];
    expect((await run({ bodyTypes })).andWhere).toHaveBeenCalledWith(
      'vehicle.body_type IN (:...bodies)',
      { bodies: bodyTypes },
    );
    expect((await run({ bodyTypes: [] })).andWhere).not.toHaveBeenCalled();
  });
});
