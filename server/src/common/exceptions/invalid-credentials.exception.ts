import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidCredentialsException extends HttpException {
  constructor(message: string = 'Pogrešan email ili lozinka.') {
    super(
      {
        statusCode: HttpStatus.UNAUTHORIZED,
        error: 'Invalid Credentials',
        message: message,
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}
