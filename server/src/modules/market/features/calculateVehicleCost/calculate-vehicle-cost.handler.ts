import { Injectable } from '@nestjs/common';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import {
  calculateVehicleCost,
  type VehicleCostResult,
} from 'src/common/finance/vehicle-cost';
import { CalculateVehicleCostDto } from './calculate-vehicle-cost.dto';

/** Obračun ne čita i ne čuva podatke, pa ruta sme da bude javna. */
@Injectable()
export class CalculateVehicleCostHandler {
  execute(dto: CalculateVehicleCostDto): VehicleCostResult {
    if (dto.residualValue !== undefined && dto.residualValue > dto.price) {
      throw new BusinessValidationException(
        'Vrednost na kraju ne može biti veća od cene vozila.',
      );
    }
    if ((dto.operatingLeaseDownPayment ?? 0) > dto.price) {
      throw new BusinessValidationException(
        'Učešće za operativni lizing ne može biti veće od cene vozila.',
      );
    }
    return calculateVehicleCost(dto);
  }
}
