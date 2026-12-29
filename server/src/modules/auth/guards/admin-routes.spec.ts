import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from 'src/common/decorators/roles.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { UpdateIndexRateController } from 'src/modules/index-rates/features/updateIndexRate/update-index-rate.controller';
import { RemoveIndexRateController } from 'src/modules/index-rates/features/removeIndexRate/remove-index-rate.controller';
import { UpdateInstrumentController } from 'src/modules/investments/features/updateInstrument/update-instrument.controller';
import { DeleteInstrumentController } from 'src/modules/investments/features/deleteInstrument/delete-instrument.controller';
import { CreateCorrelationController } from 'src/modules/investments/features/createCorrelation/create-correlation.controller';
import { UpdateCorrelationController } from 'src/modules/investments/features/updateCorrelation/update-correlation.controller';
import { DeleteCorrelationController } from 'src/modules/investments/features/deleteCorrelation/delete-correlation.controller';
import { CreateMaintenanceController } from 'src/modules/maintenances/features/createMaintenance/create-maintenance.controller';
import { CreateInsuranceController } from 'src/modules/maintenances/features/createInsurance/create-insurance.controller';
import { RegisterAdminController } from 'src/modules/users/features/registeradmin/register-admin.controller';
import { FindAllFilteredProductsController } from 'src/modules/financial-products/features/findAllFiltered/find-all-filtered-products.controller';
import { AiAnalysisController } from 'src/modules/ai/features/ai-analysis/ai-analysis.controller';

/** Regression guard for routes locked down in steps 0B/0C. */
const adminRoutes: Array<[string, { prototype: object }, string]> = [
  ['PATCH /index-rates/:id', UpdateIndexRateController, 'update'],
  ['DELETE /index-rates/:id', RemoveIndexRateController, 'remove'],
  ['PATCH /investments/:id', UpdateInstrumentController, 'update'],
  ['DELETE /investments/:id', DeleteInstrumentController, 'remove'],
  ['POST /investments/correlations', CreateCorrelationController, 'create'],
  [
    'PATCH /investments/correlations/:id',
    UpdateCorrelationController,
    'update',
  ],
  [
    'DELETE /investments/correlations/:id',
    DeleteCorrelationController,
    'remove',
  ],
  ['POST /maintenances/entry', CreateMaintenanceController, 'create'],
  ['POST /maintenances/insurance', CreateInsuranceController, 'create'],
  ['POST /users/register/admin', RegisterAdminController, 'register'],
  [
    'GET /financial-products/admin/filtered',
    FindAllFilteredProductsController,
    'findAllFiltered',
  ],
  ['POST /simulations/ai-analysis', AiAnalysisController, 'analyzeSimulation'],
];

describe('Admin-only routes', () => {
  const reflector = new Reflector();

  it.each(adminRoutes)('%s requires admin and is not public', (_, ctrl, m) => {
    const handler = (ctrl.prototype as Record<string, () => unknown>)[m];
    expect(reflector.get<string[]>(ROLES_KEY, handler)).toEqual(['admin']);
    expect(reflector.get<boolean>(IS_PUBLIC_KEY, handler)).toBeUndefined();
  });
});
