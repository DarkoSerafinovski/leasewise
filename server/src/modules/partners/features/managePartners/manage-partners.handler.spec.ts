import { AccountTokenPurpose } from 'src/common/entities/account-token.entity';
import { UserRole } from 'src/common/entities/user.entity';
import { ManagePartnersHandler } from './manage-partners.handler';

function setup({ taken = false, providerExists = true, found = {} } = {}) {
  const send = jest.fn().mockResolvedValue(true);
  const save = jest.fn();
  const userRepo = {
    createQueryBuilder: () => ({
      where: () => ({ getExists: () => Promise.resolve(taken) }),
    }),
    create: (row: object) => ({ id: 'u1', ...row }),
    save,
    findOneBy: jest.fn().mockResolvedValue(found),
  };
  const handler = new ManagePartnersHandler(
    userRepo as never,
    { existsBy: () => Promise.resolve(providerExists) } as never,
    { send } as never,
    {
      findOrCreateSalon: () => Promise.resolve({ id: 'salon-strana' }),
    } as never,
  );
  return { handler, send, save };
}
const dto = { email: ' Ana@Kuca.rs ', provider_id: 'kuca' };

describe('ManagePartnersHandler', () => {
  it('otvara nalog bez lozinke i šalje pozivnicu', async () => {
    const { handler, save, send } = setup();
    await expect(handler.create(dto)).resolves.toEqual({
      id: 'u1',
      inviteSent: true,
    });
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'ana@kuca.rs',
        role: UserRole.PARTNER,
        provider_id: 'kuca',
        password_hash: null,
      }),
    );
    expect(send).toHaveBeenCalledWith(
      AccountTokenPurpose.PARTNER_INVITE,
      expect.objectContaining({ email: 'ana@kuca.rs' }),
    );
  });

  it('salonu otvara nalog vezan za njegovu stranu, bez kuće', async () => {
    const { handler, save } = setup({ providerExists: false });
    await handler.create({ email: 'ana@salon.rs', salon_name: 'Salon' });
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        role: UserRole.SALON,
        salon_page_id: 'salon-strana',
      }),
    );
    expect(save).not.toHaveBeenCalledWith(
      expect.objectContaining({ provider_id: expect.anything() as unknown }),
    );
  });

  it('nalog ostaje i kada pozivnica ne ode', async () => {
    const { handler, send } = setup();
    send.mockRejectedValue(new Error('smtp'));
    await expect(handler.create(dto)).resolves.toMatchObject({
      inviteSent: false,
    });
  });

  it('odbija zauzetu adresu i nepostojeću kuću', async () => {
    await expect(setup({ taken: true }).handler.create(dto)).rejects.toThrow(
      'već postoji',
    );
    const { handler, save } = setup({ providerExists: false });
    await expect(handler.create(dto)).rejects.toThrow('Kuća nije pronađena.');
    expect(save).not.toHaveBeenCalled();
  });

  it('ne šalje pozivnicu isključenom nalogu', async () => {
    const { handler, send } = setup({ found: { isActive: false } });
    await expect(handler.resendInvite('u1')).rejects.toThrow('isključen');
    expect(send).not.toHaveBeenCalled();
  });
});
