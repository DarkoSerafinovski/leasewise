import { PartialType } from '@nestjs/mapped-types';
import { CreateProviderDto } from '../createProvider/create-provider.dto';

export class UpdateProviderDto extends PartialType(CreateProviderDto) {}
