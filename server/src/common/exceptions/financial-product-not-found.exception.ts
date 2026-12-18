import { HttpException, HttpStatus } from '@nestjs/common';

export class FinancialProductNotFoundException extends HttpException {
  constructor(message: string = 'Finansijski proizvod nije pronađen.') {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Financial Product Not Found',
        message: message,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
