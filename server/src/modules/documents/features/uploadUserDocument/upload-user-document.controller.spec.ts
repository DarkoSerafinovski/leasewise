import {
  type INestApplication,
  ValidationPipe,
  createParamDecorator,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { UploadUserDocumentController } from './upload-user-document.controller';
import { UploadUserDocumentHandler } from './upload-user-document.handler';
import { MAX_DOCUMENT_SIZE_BYTES } from '../../storage/document-file';

// CurrentUser čita req.user koji inače postavlja JwtAuthGuard.
jest.mock('src/modules/auth/decorators/current-user.decorator', () => ({
  CurrentUser: createParamDecorator((field: string | undefined) => {
    const user = { userId: 'user-1' } as Record<string, string>;
    return field ? user[field] : user;
  }),
}));

describe('POST /documents/upload (multipart)', () => {
  let app: INestApplication<App>;
  const handler = { execute: jest.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UploadUserDocumentController],
      providers: [{ provide: UploadUserDocumentHandler, useValue: handler }],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();
  });

  afterAll(async () => app.close());
  beforeEach(() => {
    handler.execute.mockReset();
    handler.execute.mockResolvedValue({ success: true, message: 'ok' });
  });

  it('prosleđuje fajl i doc_type_id kao broj; putanja od klijenta se ignoriše', async () => {
    await request(app.getHttpServer())
      .post('/documents/upload')
      .field('doc_type_id', '3')
      .field('file_url', 'storage/users/current_user/x.pdf')
      .attach('file', Buffer.from('%PDF-1.7 test'), {
        filename: 'izvod.pdf',
        contentType: 'application/pdf',
      })
      .expect(201);

    const [dto, user, file] = handler.execute.mock.calls[0] as [
      Record<string, unknown>,
      { userId: string },
      Express.Multer.File,
    ];
    expect(dto).toEqual({ doc_type_id: 3 });
    expect(user.userId).toBe('user-1');
    expect(file.originalname).toBe('izvod.pdf');
    expect(file.buffer.toString()).toBe('%PDF-1.7 test');
  });

  it('odbija nedostajući doc_type_id porukom na srpskom', async () => {
    const res = await request(app.getHttpServer())
      .post('/documents/upload')
      .attach('file', Buffer.from('%PDF-1.7'), 'a.pdf')
      .expect(400);
    expect(JSON.stringify(res.body)).toContain('Morate izabrati tip dokumenta');
    expect(handler.execute).not.toHaveBeenCalled();
  });

  it('fajl veći od 5 MB dobija 413 sa srpskom porukom', async () => {
    const res = await request(app.getHttpServer())
      .post('/documents/upload')
      .field('doc_type_id', '3')
      .attach('file', Buffer.alloc(MAX_DOCUMENT_SIZE_BYTES + 1, 1), 'big.pdf')
      .expect(413);
    expect((res.body as { message: string }).message).toBe(
      'Fajl je prevelik (maksimalno 5 MB).',
    );
    expect(handler.execute).not.toHaveBeenCalled();
  });
});
