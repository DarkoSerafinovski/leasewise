import { HttpException, HttpStatus } from '@nestjs/common';

export class UserNotFoundException extends HttpException {
  constructor(message: string = 'Korisnik nije pronađen.') {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        error: 'User Not Found',
        message: message,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
