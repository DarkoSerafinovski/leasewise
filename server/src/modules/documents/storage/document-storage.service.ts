import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { createReadStream, type ReadStream } from 'fs';
import { mkdir, rm, stat, writeFile } from 'fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'path';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import type { DocumentFileKind } from './document-file';

/**
 * Lokalno skladište korisničkih dokumenata (Korak 3B).
 * - Fajl se čuva kao `<UPLOAD_DIR>/<userId>/<uuid>.<ext>`; u bazi (`file_url`)
 *   ostaje samo relativni ključ `<userId>/<uuid>.<ext>`, nikad apsolutna putanja.
 * - Folder nije javno serviran: fajl se čita samo kroz
 *   `GET /documents/:id/file`, posle provere vlasništva.
 */
@Injectable()
export class DocumentStorageService {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.getOrThrow<string>('UPLOAD_DIR'));
  }

  async save(
    userId: string,
    buffer: Buffer,
    kind: DocumentFileKind,
  ): Promise<string> {
    const key = `${userId}/${randomUUID()}.${kind.ext}`;
    const path = this.resolveKey(key);
    await mkdir(join(path, '..'), { recursive: true });
    await writeFile(path, buffer, { flag: 'wx' });
    return key;
  }

  async remove(key: string): Promise<void> {
    await rm(this.resolveKey(key), { force: true });
  }

  /** Otvara fajl za čitanje; 404 ako ključ nije validan ili fajl ne postoji. */
  async open(key: string): Promise<{ stream: ReadStream; size: number }> {
    let path: string;
    try {
      path = this.resolveKey(key);
    } catch {
      throw new EntityNotFoundException('Fajl dokumenta');
    }
    const info = await stat(path).catch(() => null);
    if (!info?.isFile()) {
      throw new EntityNotFoundException('Fajl dokumenta');
    }
    return { stream: createReadStream(path), size: info.size };
  }

  /** Ključ mora ostati unutar korenskog foldera (zaštita od `../`). */
  private resolveKey(key: string): string {
    const path = resolve(this.root, key);
    const rel = relative(this.root, path);
    if (
      !rel ||
      rel.startsWith('..') ||
      isAbsolute(rel) ||
      rel.includes(`..${sep}`)
    ) {
      throw new Error(`Neispravan ključ fajla: ${key}`);
    }
    return path;
  }
}
