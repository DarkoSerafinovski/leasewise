import { ConfigService } from '@nestjs/config';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { DocumentStorageService } from './document-storage.service';

const readStream = async (stream: NodeJS.ReadableStream) => {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk as Buffer));
  return Buffer.concat(chunks);
};

describe('DocumentStorageService', () => {
  let root: string;
  let storage: DocumentStorageService;
  const userId = '7f1c2b8e-0000-4000-8000-000000000001';

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'lw-docs-'));
    storage = new DocumentStorageService({
      getOrThrow: () => root,
    } as unknown as ConfigService);
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('čuva fajl pod nasumičnim imenom u folderu korisnika i čita ga nazad', async () => {
    const content = Buffer.from('%PDF-1.7 test');
    const key = await storage.save(userId, content, {
      mime: 'application/pdf',
      ext: 'pdf',
    });

    expect(key).toMatch(new RegExp(`^${userId}/[0-9a-f-]{36}\\.pdf$`));
    expect(readFileSync(join(root, key))).toEqual(content);

    const { stream, size } = await storage.open(key);
    expect(size).toBe(content.length);
    expect(await readStream(stream)).toEqual(content);
  });

  it('dva uploada istog korisnika ne prepisuju jedan drugog', async () => {
    const kind = { mime: 'image/png', ext: 'png' } as const;
    const a = await storage.save(userId, Buffer.from('a'), kind);
    const b = await storage.save(userId, Buffer.from('b'), kind);
    expect(a).not.toBe(b);
  });

  it('remove briše fajl', async () => {
    const key = await storage.save(userId, Buffer.from('x'), {
      mime: 'image/jpeg',
      ext: 'jpg',
    });
    await storage.remove(key);
    expect(existsSync(join(root, key))).toBe(false);
  });

  it('ne izlazi iz korenskog foldera i vraća 404 za nepostojeći fajl', async () => {
    await expect(storage.open('../../etc/passwd')).rejects.toMatchObject({
      status: 404,
    });
    await expect(storage.open(`${userId}/nema.pdf`)).rejects.toMatchObject({
      status: 404,
    });
    // Stari "lažni" zapisi iz vremena pre pravog uploada.
    await expect(
      storage.open('storage/users/current_user/ugovor.pdf'),
    ).rejects.toMatchObject({ status: 404 });
  });
});
