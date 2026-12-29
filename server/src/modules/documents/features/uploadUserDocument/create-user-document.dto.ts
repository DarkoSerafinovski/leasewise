import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, Min } from 'class-validator';

/**
 * Telo multipart zahteva `POST /documents/upload` (Korak 3B). Sam fajl stiže
 * u polju `file`; klijent više ne šalje putanju (`file_url`), nju određuje server.
 */
export class CreateUserDocumentDto {
  @IsNotEmpty({ message: 'Morate izabrati tip dokumenta' })
  @Type(() => Number)
  @IsInt({ message: 'Tip dokumenta mora biti ceo broj' })
  @Min(1, { message: 'Tip dokumenta mora biti ceo broj' })
  doc_type_id!: number;
}
