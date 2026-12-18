import { HttpException, HttpStatus } from '@nestjs/common';

export class FeatureInUseException extends HttpException {
  constructor(
    message: string = 'Karakteristika se već koristi i ne može biti obrisana.',
  ) {
    super(
      {
        statusCode: HttpStatus.CONFLICT,
        error: 'Feature In Use',
        message: message,
      },
      HttpStatus.CONFLICT,
    );
  }
}
