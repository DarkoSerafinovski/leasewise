import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  StreamableFile,
} from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { assertOwnerOrAdmin } from 'src/common/auth/ownership';
import { FindOneDocumentHandler } from '../findOneDocument/find-one-document.handler';
import { DocumentStorageService } from '../../storage/document-storage.service';

/** RFC 5987 ime fajla, da i ime sa č/ć/š/ž/đ preživi u zaglavlju. */
export function contentDisposition(filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  return `inline; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

@Controller('documents')
export class DownloadDocumentFileController {
  constructor(
    private readonly findOneDocumentHandler: FindOneDocumentHandler,
    private readonly storage: DocumentStorageService,
  ) {}

  /** Sadržaj dokumenta: samo vlasnik ili admin (Korak 3B). */
  @Get(':id/file')
  async download(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ActiveUserData,
  ): Promise<StreamableFile> {
    const doc = await this.findOneDocumentHandler.execute(id);
    assertOwnerOrAdmin(user, doc.user_id);

    const { stream, size } = await this.storage.open(doc.file_url);
    const filename =
      doc.original_name ?? doc.file_url.split('/').pop() ?? 'dokument';

    return new StreamableFile(stream, {
      type: doc.mime_type ?? 'application/octet-stream',
      length: size,
      disposition: contentDisposition(filename),
    });
  }
}
