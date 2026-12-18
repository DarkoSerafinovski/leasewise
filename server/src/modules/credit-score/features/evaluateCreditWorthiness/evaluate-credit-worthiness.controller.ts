import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { EvaluateCreditWorthinessHandler } from './evaluate-credit-worthiness.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { EvaluateCreditDto } from './evaluate-credit-worthiness.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('credit-score')
export class EvaluateCreditWorthinessController {
  constructor(
    private readonly evaluateCreditWorthinessHandler: EvaluateCreditWorthinessHandler,
  ) {}

  @Post('evaluate')
  @UseGuards(RolesGuard)
  @Roles('individual', 'business')
  @HttpCode(HttpStatus.CREATED)
  async evaluate(
    @CurrentUser('userId') id: string,
    @Body() dto: EvaluateCreditDto,
  ) {
    return this.evaluateCreditWorthinessHandler.execute(id, dto);
  }
}
