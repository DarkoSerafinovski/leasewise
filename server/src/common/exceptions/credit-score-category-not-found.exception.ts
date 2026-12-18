import { HttpException, HttpStatus } from '@nestjs/common';

export class CreditScoreCategoryNotFoundException extends HttpException {
  constructor(message: string = 'Tražena kategorija boniteta nije pronađena.') {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Credit Score Category Not Found',
        message: message,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
