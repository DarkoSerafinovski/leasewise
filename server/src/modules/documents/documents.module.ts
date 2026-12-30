import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentType } from '../../common/entities/document-types.entity';
import { UserDocument } from '../../common/entities/user-document.entity';
import { CreateDocumentTypeController } from './features/createDocumentType/create-document-type.controller';
import { CreateDocumentTypeHandler } from './features/createDocumentType/create-document-type.handler';
import { FindAllDocumentTypesController } from './features/findAllDocumentTypes/find-all-document-types.controller';
import { FindAllDocumentTypesHandler } from './features/findAllDocumentTypes/find-all-document-types.handler';
import { UpdateDocumentTypeController } from './features/updateDocumentType/update-document-type.controller';
import { UpdateDocumentTypeHandler } from './features/updateDocumentType/update-document-type.handler';
import { DeleteDocumentTypeHandler } from './features/deleteDocumentType/delete-document-type.handler';
import { DeleteDocumentTypeController } from './features/deleteDocumentType/delete-document-type.controller';
import { UploadUserDocumentController } from './features/uploadUserDocument/upload-user-document.controller';
import { UploadUserDocumentHandler } from './features/uploadUserDocument/upload-user-document.handler';
import { VerifyDocumentHandler } from './features/verifyDocument/verify-document.handler';
import { VerifyDocumentController } from './features/verifyDocument/verify-document.controller';
import { FindUserDocumentsController } from './features/findUserDocuments/find-user-documents.controller';
import { FindMyDocumentsController } from './features/findMyDocuments/find-my-documents.controller';
import { FindUserDocumentsHandler } from './features/findUserDocuments/find-user-documents.handler';
import { FindAllPendingDocumentsController } from './features/findAllPendingDocuments/find-all-pending-documents.controller';
import { FindAllPendingDocumentsHandler } from './features/findAllPendingDocuments/find-all-pending-documents.handler';
import { FindOneDocumentController } from './features/findOneDocument/find-one-document.controller';
import { FindOneDocumentHandler } from './features/findOneDocument/find-one-document.handler';
import { DownloadDocumentFileController } from './features/downloadDocumentFile/download-document-file.controller';
import { DocumentStorageService } from './storage/document-storage.service';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentType, UserDocument])],
  controllers: [
    CreateDocumentTypeController,
    FindAllDocumentTypesController,
    UpdateDocumentTypeController,
    DeleteDocumentTypeController,
    UploadUserDocumentController,
    VerifyDocumentController,
    FindUserDocumentsController,
    FindMyDocumentsController,
    FindAllPendingDocumentsController,
    FindOneDocumentController,
    DownloadDocumentFileController,
  ],
  providers: [
    CreateDocumentTypeHandler,
    FindAllDocumentTypesHandler,
    UpdateDocumentTypeHandler,
    DeleteDocumentTypeHandler,
    UploadUserDocumentHandler,
    VerifyDocumentHandler,
    FindUserDocumentsHandler,
    FindAllPendingDocumentsHandler,
    FindOneDocumentHandler,
    DocumentStorageService,
  ],
  exports: [TypeOrmModule, DocumentStorageService],
})
export class DocumentsModule {}
