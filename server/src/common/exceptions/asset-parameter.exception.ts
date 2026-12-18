import { HttpException, HttpStatus } from '@nestjs/common';

export class AssetParameterException extends HttpException {
  constructor(message: string = 'Neispravni parametri za kreiranje imovine.') {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Invalid Asset Parameters',
        message: message,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
