import { HttpException, HttpStatus } from '@nestjs/common';

export class FeatureAlreadyExistsException extends HttpException {
  constructor(
    message: string = 'Karakteristika sa tim nazivom već postoji u datoj kategoriji.',
  ) {
    super(
      {
        statusCode: HttpStatus.CONFLICT,
        error: 'Feature Already Exists',
        message: message,
      },
      HttpStatus.CONFLICT,
    );
  }
}
