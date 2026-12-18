import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidCreditAmountException extends HttpException {
  constructor(
    message: string = 'Zatraženi iznos nije u dozvoljenom opsegu za ovaj finansijski proizvod.',
  ) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Invalid Credit Amount',
        message: message,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
