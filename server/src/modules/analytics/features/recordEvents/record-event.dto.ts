import { IsIn } from 'class-validator';
import {
  PAGE_EVENTS,
  type PageEvent,
} from 'src/common/entities/daily-count.entity';

export class RecordPageEventDto {
  @IsIn(PAGE_EVENTS, { message: 'Nepoznat događaj.' })
  event!: PageEvent;
}
