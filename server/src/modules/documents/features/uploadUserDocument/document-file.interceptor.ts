import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Observable } from 'rxjs';
import {
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_LABEL,
} from '../../storage/document-file';

const BaseDocumentFileInterceptor = FileInterceptor('file', {
  storage: memoryStorage(),
  limits: { fileSize: MAX_DOCUMENT_SIZE_BYTES, files: 1, fields: 5 },
});

/**
 * Multipart polje `file` u memoriji (najviše 5 MB, jedan fajl). Tip i sadržaj
 * proverava handler (`assertValidDocumentFile`) pre upisa na disk. Multer-ova
 * poruka za prevelik fajl je na engleskom, pa se ovde zamenjuje srpskom.
 */
@Injectable()
export class DocumentFileInterceptor extends BaseDocumentFileInterceptor {
  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<unknown>> {
    try {
      return await super.intercept(context, next);
    } catch (error) {
      if (error instanceof PayloadTooLargeException) {
        throw new PayloadTooLargeException(
          `Fajl je prevelik (maksimalno ${MAX_DOCUMENT_SIZE_LABEL}).`,
        );
      }
      throw error;
    }
  }
}
