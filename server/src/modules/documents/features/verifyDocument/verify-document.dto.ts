import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { DocumentStatus } from 'src/common/entities/user-document.entity';

export class VerifyDocumentDto {
  @IsEnum(DocumentStatus)
  @IsNotEmpty()
  status!: DocumentStatus;

  @ValidateIf((o) => o.status === DocumentStatus.REJECTED)
  @IsNotEmpty({ message: 'Morate navesti razlog odbijanja dokumenta.' })
  @IsString()
  rejection_reason?: string;

  /** Iznos koji je administrator uporedio sa dokumentom. */
  @IsOptional()
  @IsNumber()
  confirmed_income?: number;
}
