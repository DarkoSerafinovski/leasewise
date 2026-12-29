import type { Repository } from 'typeorm';
import {
  DocumentAudience,
  type DocumentType,
} from 'src/common/entities/document-types.entity';
import {
  DocumentStatus,
  type UserDocument,
} from 'src/common/entities/user-document.entity';
import type { DocumentStorageService } from '../../storage/document-storage.service';
import { UploadUserDocumentHandler } from './upload-user-document.handler';

const PDF = Buffer.from('%PDF-1.7 sadrzaj');
const userId = 'user-1';
const user = {
  userId,
  email: 'a@test.com',
  role: 'individual',
  sessionId: 's1',
};

function setup(
  opts: {
    pending?: boolean;
    saveFails?: boolean;
    audience?: DocumentAudience;
  } = {},
) {
  const userDocRepo = {
    findOne: jest.fn().mockResolvedValue(opts.pending ? { id: 'p' } : null),
    create: jest.fn((v: Partial<UserDocument>) => v),
    save: opts.saveFails
      ? jest.fn().mockRejectedValue(new Error('db down'))
      : jest.fn((v: Partial<UserDocument>) => Promise.resolve(v)),
  };
  const docTypeRepo = {
    findOne: jest.fn().mockResolvedValue({
      id: 2,
      name: 'Lična karta',
      audience: opts.audience ?? DocumentAudience.ALL,
    }),
  };
  const storage = {
    save: jest.fn().mockResolvedValue(`${userId}/abc.pdf`),
    remove: jest.fn().mockResolvedValue(undefined),
  };
  const handler = new UploadUserDocumentHandler(
    userDocRepo as unknown as Repository<UserDocument>,
    docTypeRepo as unknown as Repository<DocumentType>,
    storage as unknown as DocumentStorageService,
  );
  return { handler, userDocRepo, storage };
}

const pdfFile = {
  buffer: PDF,
  size: PDF.length,
  mimetype: 'application/pdf',
  originalname: 'izvod.pdf',
};

describe('UploadUserDocumentHandler', () => {
  it('čuva fajl i upisuje ključ i metapodatke (bez putanje od klijenta)', async () => {
    const { handler, userDocRepo, storage } = setup();

    const res = await handler.execute({ doc_type_id: 2 }, user, pdfFile);

    expect(res.success).toBe(true);
    expect(storage.save).toHaveBeenCalledWith(userId, PDF, {
      mime: 'application/pdf',
      ext: 'pdf',
    });
    expect(userDocRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: userId,
        doc_type_id: 2,
        file_url: `${userId}/abc.pdf`,
        original_name: 'izvod.pdf',
        mime_type: 'application/pdf',
        size_bytes: PDF.length,
        status: DocumentStatus.PENDING,
      }),
    );
  });

  it('neispravan fajl se odbija pre bilo kakvog upisa', async () => {
    const { handler, storage, userDocRepo } = setup();
    const exe = Buffer.from('MZ\x90\x00');
    await expect(
      handler.execute({ doc_type_id: 2 }, user, {
        ...pdfFile,
        buffer: exe,
        size: exe.length,
      }),
    ).rejects.toMatchObject({ status: 400 });
    expect(storage.save).not.toHaveBeenCalled();
    expect(userDocRepo.save).not.toHaveBeenCalled();
  });

  it('odbija dokument namenjen drugoj vrsti naloga', async () => {
    const { handler, storage } = setup({ audience: DocumentAudience.BUSINESS });
    await expect(
      handler.execute({ doc_type_id: 2 }, user, pdfFile),
    ).rejects.toMatchObject({ status: 400 });
    expect(storage.save).not.toHaveBeenCalled();
  });

  it('ne upisuje fajl ako dokument istog tipa već čeka pregled', async () => {
    const { handler, storage } = setup({ pending: true });
    await expect(
      handler.execute({ doc_type_id: 2 }, user, pdfFile),
    ).rejects.toMatchObject({ status: 409 });
    expect(storage.save).not.toHaveBeenCalled();
  });

  it('briše upisan fajl ako čuvanje u bazi ne uspe', async () => {
    const { handler, storage } = setup({ saveFails: true });
    await expect(
      handler.execute({ doc_type_id: 2 }, user, pdfFile),
    ).rejects.toThrow('db down');
    expect(storage.remove).toHaveBeenCalledWith(`${userId}/abc.pdf`);
  });
});
