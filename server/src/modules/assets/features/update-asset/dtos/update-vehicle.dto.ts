import { PartialType } from '@nestjs/mapped-types';
import { CreateVehicleDto } from '../../create-asset/dtos/create-vehicle.dto';

export class UpdateVehicleDto extends PartialType(CreateVehicleDto) {}
