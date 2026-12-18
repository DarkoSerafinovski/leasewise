import { HttpException, HttpStatus } from '@nestjs/common';

export class AssetNotFoundException extends HttpException {
  constructor(message: string = 'Traženi predmet ili imovina nije pronađena.') {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Asset Not Found',
        message: message,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
