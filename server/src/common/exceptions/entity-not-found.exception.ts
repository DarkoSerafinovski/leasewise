import { HttpException, HttpStatus } from '@nestjs/common';

export class EntityNotFoundException extends HttpException {
  constructor(entityName: string, identifier?: string | number) {
    const message = identifier
      ? `${entityName} sa ID-jem ${identifier} nije pronađen.`
      : `${entityName} nije pronađen.`;

    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        error: `${entityName} Not Found`,
        message,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
