import { PartialType } from '@nestjs/mapped-types';
import { CreateIndexRateDto } from '../createIndexRate/create-index-rate.dto';

export class UpdateIndexRateDto extends PartialType(CreateIndexRateDto) {}
