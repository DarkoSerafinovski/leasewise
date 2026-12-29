import {
  DocumentStatus,
  type UserDocument,
} from 'src/common/entities/user-document.entity';
import type { Repository } from 'typeorm';
import { VerifyDocumentHandler } from './verify-document.handler';

function setup(provesIncome: boolean, income = '1250.00') {
  const document = {
    id: 'doc-1',
    status: DocumentStatus.PENDING,
    type: { name: 'Potvrda o prihodima', proves_income: provesIncome },
    user: { individualProfile: { monthly_net_income: income } },
  } as unknown as UserDocument;
  const save = jest.fn();
  const handler = new VerifyDocumentHandler({
    findOne: jest.fn().mockResolvedValue(document),
    save,
  } as unknown as Repository<UserDocument>);
  return { handler, document, save };
}

describe('VerifyDocumentHandler', () => {
  it('odobren dokaz prihoda pamti potvrđeni iznos', async () => {
    const { handler, document, save } = setup(true);
    await handler.execute('doc-1', {
      status: DocumentStatus.VERIFIED,
      confirmed_income: 1_250,
    });
    expect(save).toHaveBeenCalledWith(document);
    expect(document.verified_income).toBe(1_250);
    expect(document.verified_at).toBeInstanceOf(Date);
  });

  it.each([
    ['iznos nije poslat', undefined, '1250.00'],
    ['korisnik je promenio prihod', 1_250, '3000.00'],
    ['prihod nije unet', 0, '0.00'],
  ])('ne odobrava kada %s', async (_, confirmed_income, income) => {
    const { handler, save } = setup(true, income);
    await expect(
      handler.execute('doc-1', {
        status: DocumentStatus.VERIFIED,
        confirmed_income,
      }),
    ).rejects.toThrow();
    expect(save).not.toHaveBeenCalled();
  });

  it('ostali dokumenti ne potvrđuju prihod, ni kada je iznos poslat', async () => {
    const { handler, document } = setup(false);
    await handler.execute('doc-1', {
      status: DocumentStatus.VERIFIED,
      confirmed_income: 1_250,
    });
    expect(document.status).toBe(DocumentStatus.VERIFIED);
    expect(document.verified_income).toBeNull();
  });

  it('odbijanje briše raniju potvrdu', async () => {
    const { handler, document } = setup(true);
    document.verified_income = 1_250;
    document.verified_at = new Date();
    await handler.execute('doc-1', {
      status: DocumentStatus.REJECTED,
      rejection_reason: 'Nečitko',
    });
    expect(document.verified_income).toBeNull();
    expect(document.verified_at).toBeNull();
  });
});
