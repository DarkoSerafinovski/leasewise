import { PartialType } from '@nestjs/mapped-types';
import { CreateFeatureDto } from '../create-feature/create-feature.dto';

export class UpdateFeatureDto extends PartialType(CreateFeatureDto) {}
