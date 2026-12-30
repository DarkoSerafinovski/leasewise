import { Controller, Get, Query, StreamableFile } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { ExportPlanPdfHandler } from '../exportPlanPdf/export-plan-pdf.handler';
import { BuildPlanHandler } from './build-plan.handler';
import { PlanQueryDto } from './plan-query.dto';

/** „Moj finansijski plan“: isti sadržaj na strani i u PDF-u. */
@Controller('financial-plan')
@Roles('individual', 'business')
export class FinancialPlanController {
  constructor(
    private readonly plan: BuildPlanHandler,
    private readonly pdf: ExportPlanPdfHandler,
  ) {}

  @Get()
  find(
    @Query() { simulationId }: PlanQueryDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.plan.execute(userId, simulationId);
  }

  @Get('pdf')
  async export(
    @Query() { simulationId }: PlanQueryDto,
    @CurrentUser('userId') userId: string,
  ): Promise<StreamableFile> {
    return new StreamableFile(await this.pdf.execute(userId, simulationId), {
      type: 'application/pdf',
      disposition: 'attachment; filename="moj-finansijski-plan.pdf"',
    });
  }
}
