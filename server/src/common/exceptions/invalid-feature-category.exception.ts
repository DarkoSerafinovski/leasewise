import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidFeatureCategoryException extends HttpException {
  constructor(
    message: string = 'Kategorija karakteristike se ne poklapa sa tipom imovine.',
  ) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Invalid Feature Category',
        message: message,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
