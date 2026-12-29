import { ForbiddenException, StreamableFile } from '@nestjs/common';
import { Readable } from 'stream';
import type { ReadStream } from 'fs';
import { UserRole, type ActiveUserData } from 'src/common/entities/user.entity';
import type { UserDocument } from 'src/common/entities/user-document.entity';
import type { FindOneDocumentHandler } from '../findOneDocument/find-one-document.handler';
import type { DocumentStorageService } from '../../storage/document-storage.service';
import {
  contentDisposition,
  DownloadDocumentFileController,
} from './download-document-file.controller';

const owner: ActiveUserData = {
  userId: 'owner-1',
  email: 'owner@example.com',
  role: UserRole.INDIVIDUAL,
  sessionId: 's1',
};
const stranger = { ...owner, userId: 'other-2' };
const admin = {
  ...owner,
  userId: 'admin-3',
  role: UserRole.ADMIN,
} as ActiveUserData;

function setup() {
  const doc = {
    id: 'doc-1',
    user_id: owner.userId,
    file_url: 'owner-1/abc.pdf',
    original_name: 'Lična karta.pdf',
    mime_type: 'application/pdf',
  } as UserDocument;
  const finder = { execute: jest.fn().mockResolvedValue(doc) };
  const storage = {
    open: jest.fn().mockResolvedValue({
      stream: Readable.from([Buffer.from('%PDF-')]) as unknown as ReadStream,
      size: 5,
    }),
  };
  const controller = new DownloadDocumentFileController(
    finder as unknown as FindOneDocumentHandler,
    storage as unknown as DocumentStorageService,
  );
  return { controller, storage };
}

describe('DownloadDocumentFileController (IDOR)', () => {
  it('vlasnik dobija fajl sa ispravnim zaglavljima', async () => {
    const { controller, storage } = setup();
    const file = await controller.download('doc-1', owner);

    expect(file).toBeInstanceOf(StreamableFile);
    const headers = file.getHeaders();
    expect(headers.type).toBe('application/pdf');
    expect(headers.length).toBe(5);
    expect(headers.disposition).toContain(
      "filename*=UTF-8''Li%C4%8Dna%20karta.pdf",
    );
    expect(storage.open).toHaveBeenCalledWith('owner-1/abc.pdf');
  });

  it('admin može da preuzme tuđi dokument', async () => {
    const { controller } = setup();
    await expect(controller.download('doc-1', admin)).resolves.toBeInstanceOf(
      StreamableFile,
    );
  });

  it('drugi korisnik dobija 403 i fajl se ne otvara', async () => {
    const { controller, storage } = setup();
    await expect(controller.download('doc-1', stranger)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(storage.open).not.toHaveBeenCalled();
  });
});

describe('contentDisposition', () => {
  it('daje ASCII fallback bez navodnika i UTF-8 ime', () => {
    expect(contentDisposition('a"b\\č.pdf')).toBe(
      `inline; filename="a_b__.pdf"; filename*=UTF-8''a%22b%5C%C4%8D.pdf`,
    );
  });
});
