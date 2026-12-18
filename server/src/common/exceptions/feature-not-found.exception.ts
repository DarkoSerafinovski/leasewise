import { HttpException, HttpStatus } from '@nestjs/common';

export class FeatureNotFoundException extends HttpException {
  constructor(message: string = 'Tražena karakteristika nije pronađena.') {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Feature Not Found',
        message: message,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
