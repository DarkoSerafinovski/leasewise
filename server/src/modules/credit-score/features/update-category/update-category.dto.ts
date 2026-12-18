import { PartialType } from '@nestjs/mapped-types';
import { CreateCreditScoreCategoryDto } from '../create-category/create-category.dto';

export class UpdateCreditScoreCategoryDto extends PartialType(
  CreateCreditScoreCategoryDto,
) {}
