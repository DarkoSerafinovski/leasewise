import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { DocumentAudience } from 'src/common/entities/document-types.entity';

export class UpdateDocumentTypeDto {
  @IsOptional()
  @IsNotEmpty({ message: 'Naziv tipa dokumenta ne može biti prazan.' })
  @IsString()
  name?: string;

  @IsOptional()
  @IsNotEmpty({ message: 'Kod tipa dokumenta ne može biti prazan.' })
  @IsString()
  @Matches(/^[A-Z0-9_]+$/, {
    message:
      'Code must be uppercase and can only contain letters, numbers, and underscores (e.g., ID_CARD)',
  })
  code?: string;

  @IsOptional()
  @IsBoolean()
  is_mandatory?: boolean;

  @IsOptional()
  @IsBoolean()
  proves_income?: boolean;

  @IsOptional()
  @IsEnum(DocumentAudience, {
    message: 'Izaberite da li dokument važi za sve, fizička lica ili firme.',
  })
  audience?: DocumentAudience;
}
