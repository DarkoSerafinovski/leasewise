import { HttpException, HttpStatus } from '@nestjs/common';

export class BusinessValidationException extends HttpException {
  constructor(message: string) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Business Validation Error',
        message,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
