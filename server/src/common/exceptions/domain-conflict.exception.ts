import { HttpException, HttpStatus } from '@nestjs/common';

export class DomainConflictException extends HttpException {
  constructor(message: string) {
    super(
      {
        statusCode: HttpStatus.CONFLICT,
        error: 'Domain Conflict',
        message,
      },
      HttpStatus.CONFLICT,
    );
  }
}
