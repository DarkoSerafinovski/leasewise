import { IsIn } from 'class-validator';
import type { NotificationScope } from '../../notifications.service';

export class MarkReadDto {
  @IsIn(['financing', 'inquiries'])
  scope!: NotificationScope;
}
