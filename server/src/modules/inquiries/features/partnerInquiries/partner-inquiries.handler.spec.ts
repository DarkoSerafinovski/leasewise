import { InquiryStatus } from 'src/common/entities/inquiry.entity';
import { PartnerInquiriesHandler } from './partner-inquiries.handler';

const inquiry = {
  id: 'u1',
  provider_id: 'kuca',
  status: InquiryStatus.NEW,
  vehicle_name: 'Škoda Octavia',
};

function setup(found: object | null = inquiry) {
  const update = jest.fn().mockResolvedValue({ affected: 1 });
  const find = jest.fn().mockResolvedValue([]);
  const notifyCustomer = jest.fn();
  const handler = new PartnerInquiriesHandler(
    {
      find,
      findOneBy: jest.fn().mockResolvedValue(found),
      manager: {
        transaction: (run: (m: object) => unknown) => run({ update }),
      },
    } as never,
    {
      getProvider: jest.fn().mockResolvedValue({ id: 'kuca', name: 'OTP' }),
    } as never,
    { notifyCustomer } as never,
  );
  return { handler, update, find, notifyCustomer };
}

describe('PartnerInquiriesHandler', () => {
  it('menja stanje i javlja kupcu', async () => {
    const { handler, notifyCustomer } = setup();
    await handler.setStatus('p1', 'u1', InquiryStatus.CONTACTED);
    expect(notifyCustomer).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ status: InquiryStatus.CONTACTED }),
      'OTP',
    );
  });

  it('isto stanje ne šalje ponovo', async () => {
    const { handler, update } = setup();
    await handler.setStatus('p1', 'u1', InquiryStatus.NEW);
    expect(update).not.toHaveBeenCalled();
  });

  it('odbija upit druge kuće', async () => {
    const { handler, update } = setup({ ...inquiry, provider_id: 'druga' });
    await expect(
      handler.setStatus('p1', 'u1', InquiryStatus.WON),
    ).rejects.toMatchObject({ status: 403 });
    expect(update).not.toHaveBeenCalled();
  });

  it('odbija povučen upit i ne javlja kupcu', async () => {
    const { handler, update, notifyCustomer } = setup();
    update.mockResolvedValue({ affected: 0 });
    await expect(
      handler.setStatus('p1', 'u1', InquiryStatus.WON),
    ).rejects.toThrow('povukao');
    expect(notifyCustomer).not.toHaveBeenCalled();
  });

  it('ne otvara zatvoren upit pored novog istog', async () => {
    const { handler, update } = setup();
    update.mockRejectedValue({ code: '23505' });
    await expect(
      handler.setStatus('p1', 'u1', InquiryStatus.CONTACTED),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('izvozi samo upite svoje kuće', async () => {
    const { handler, find } = setup();
    await handler.exportCsv('p1');
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ provider_id: 'kuca' }) as object,
      }),
    );
  });
});
