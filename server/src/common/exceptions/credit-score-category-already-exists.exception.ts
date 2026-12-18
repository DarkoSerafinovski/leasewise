import { HttpException, HttpStatus } from '@nestjs/common';

export class CreditScoreCategoryAlreadyExistsException extends HttpException {
  constructor(
    message: string = 'Kategorija boniteta sa datom oznakom već postoji.',
  ) {
    super(
      {
        statusCode: HttpStatus.CONFLICT,
        error: 'Credit Score Category Already Exists',
        message: message,
      },
      HttpStatus.CONFLICT,
    );
  }
}
