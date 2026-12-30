import { PartnerPagesService } from './partner-pages.service';

function setup(
  user: object | null,
  { page = null as object | null, taken = [] as string[] } = {},
) {
  const save = jest.fn((row: object) => Promise.resolve(row));
  const pageRepo = {
    findOne: () => Promise.resolve(page),
    findOneOrFail: () => Promise.resolve({ created: true }),
    existsBy: ({ slug }: { slug?: string }) =>
      Promise.resolve(taken.includes(slug ?? '')),
    create: (row: object) => row,
    save,
  };
  const service = new PartnerPagesService(
    pageRepo as never,
    { findOne: () => Promise.resolve(user) } as never,
  );
  return { service, save };
}

describe('PartnerPagesService', () => {
  it('salonu vraća stranu njegovog salona', async () => {
    const salonPage = { id: 's1' };
    await expect(setup({ salonPage }).service.findOwn('u1')).resolves.toBe(
      salonPage,
    );
  });

  it('kući pravi stranu sa slobodnom adresom', async () => {
    const { service, save } = setup(
      { provider: { id: 'k1', name: 'OTP Banka' } },
      { taken: ['otp-banka'] },
    );
    await service.findOwn('u1');
    expect(save).toHaveBeenCalledWith({
      provider_id: 'k1',
      slug: 'otp-banka-2',
    });
  });

  it('ne pravi drugu stranu iste kuće', async () => {
    const page = { id: 'p1' };
    const { service, save } = setup(
      { provider: { id: 'k1', name: 'OTP Banka' } },
      { page },
    );
    await expect(service.findOwn('u1')).resolves.toBe(page);
    expect(save).not.toHaveBeenCalled();
  });

  it('odbija nalog bez kuće i salona', async () => {
    await expect(setup({}).service.findOwn('u1')).rejects.toThrow(
      'nije povezan',
    );
  });
});
