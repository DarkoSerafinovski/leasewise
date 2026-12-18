import { HttpException, HttpStatus } from '@nestjs/common';

export class SimulationParameterException extends HttpException {
  constructor(
    message: string = 'Neispravni ili nedostajući parametri za finansijsku simulaciju.',
  ) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Invalid Simulation Parameters',
        message: message,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
