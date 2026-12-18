import { HttpException, HttpStatus } from '@nestjs/common';

export class CreditSnapshotNotFoundException extends HttpException {
  constructor(message: string = 'Kreditni snapshot nije pronađen.') {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Credit Snapshot Not Found',
        message: message,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
