import { ManagePageHandler, MAX_LOGO_SIZE_BYTES } from './manage-page.handler';
import type { UpdatePageDto } from './update-page.dto';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PDF = Buffer.from('%PDF-1.7');

function setup(changes: object = {}) {
  const page = {
    id: 'p1',
    slug: 'kuca',
    provider_id: 'k1',
    provider: { name: 'Kuća' },
    salon_name: null,
    offered_provider_ids: [],
    logo_key: null,
    ...changes,
  };
  const storage = {
    save: jest.fn().mockResolvedValue('logos/nov.png'),
    remove: jest.fn().mockResolvedValue(undefined),
  };
  const pageRepo = {
    save: jest.fn((row: object) => Promise.resolve(row)),
    update: jest.fn().mockResolvedValue(undefined),
  };
  const handler = new ManagePageHandler(
    pageRepo as never,
    { findOwn: () => Promise.resolve(page) } as never,
    {
      findProviders: () => Promise.resolve([{ id: 'k1', name: 'Kuća' }]),
    } as never,
    storage as never,
  );
  return { handler, storage, pageRepo };
}
const SALON = { provider_id: null, provider: null, salon_name: 'Salon' };
const dto: UpdatePageDto = {
  color: '#AA0000',
  phone: '011 123 456',
  is_published: true,
};

describe('ManagePageHandler', () => {
  it('čuva stranu i briše izostavljena polja', async () => {
    const { handler } = setup({ headline: 'Staro' });
    await expect(handler.update('u1', dto)).resolves.toMatchObject({
      kind: 'house',
      name: 'Kuća',
      color: '#aa0000',
      headline: null,
      isPublished: true,
    });
  });

  it('ne objavljuje stranu bez kontakta', async () => {
    const { handler, pageRepo } = setup();
    await expect(handler.update('u1', { ...dto, phone: null })).rejects.toThrow(
      'telefon ili email',
    );
    expect(pageRepo.save).not.toHaveBeenCalled();
  });

  it('salon bira samo postojeće kuće, a bez kuće ne objavljuje', async () => {
    const saved = await setup(SALON).handler.update('u1', {
      ...dto,
      offered_provider_ids: ['k1', 'k1', 'nepoznata'],
    });
    expect(saved.offeredProviderIds).toEqual(['k1']);
    await expect(setup(SALON).handler.update('u1', dto)).rejects.toThrow(
      'bar jednu kuću',
    );
  });

  it('kuća ne može da izabere druge kuće', async () => {
    const saved = await setup().handler.update('u1', {
      ...dto,
      offered_provider_ids: ['k2'],
    });
    expect(saved.offeredProviderIds).toEqual([]);
  });

  it('nov logo zamenjuje stari fajl', async () => {
    const { handler, storage } = setup({ logo_key: 'logos/star.png' });
    await expect(
      handler.setLogo('u1', { buffer: PNG, size: PNG.length }),
    ).resolves.toMatchObject({ logoVersion: 'nov' });
    expect(storage.remove).toHaveBeenCalledWith('logos/star.png');
  });

  it('odbija PDF i prevelik logo', async () => {
    const { handler, storage } = setup();
    await expect(
      handler.setLogo('u1', { buffer: PDF, size: PDF.length }),
    ).rejects.toThrow('PNG ili JPG');
    await expect(
      handler.setLogo('u1', { buffer: PNG, size: MAX_LOGO_SIZE_BYTES + 1 }),
    ).rejects.toThrow('1 MB');
    expect(storage.save).not.toHaveBeenCalled();
  });
});
