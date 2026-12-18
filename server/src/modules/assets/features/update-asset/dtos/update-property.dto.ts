import { PartialType } from '@nestjs/mapped-types';
import { CreatePropertyDto } from '../../create-asset/dtos/create-property.dto';

export class UpdatePropertyDto extends PartialType(CreatePropertyDto) {}
