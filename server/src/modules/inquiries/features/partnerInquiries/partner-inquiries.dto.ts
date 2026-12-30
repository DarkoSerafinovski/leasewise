import { Type } from 'class-transformer';
import { IsEnum, IsIn, IsInt, IsOptional, Min } from 'class-validator';
import { InquiryStatus } from 'src/common/entities/inquiry.entity';

export const INQUIRY_FILTERS = [
  ...Object.values(InquiryStatus),
  'withdrawn',
] as const;
export type InquiryFilter = (typeof INQUIRY_FILTERS)[number];

export class PartnerInquiriesQueryDto {
  /** Bez njega su svi upiti. */
  @IsOptional()
  @IsIn(INQUIRY_FILTERS, { message: 'Stanje upita nije ispravno.' })
  status?: InquiryFilter;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
}

export class InquiryStatusDto {
  @IsEnum(InquiryStatus, { message: 'Stanje upita nije ispravno.' })
  status!: InquiryStatus;
}
