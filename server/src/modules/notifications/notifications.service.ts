import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import {
  Notification,
  NotificationType,
} from 'src/common/entities/notification.entity';

const MAX_SHOWN = 20;

/** Strana na kojoj se obaveštenja čitaju. */
export type NotificationScope = 'financing' | 'inquiries';

const SCOPE_TYPES: Record<NotificationScope, NotificationType[]> = {
  financing: [NotificationType.REFINANCING, NotificationType.RATE_CHANGE],
  inquiries: [
    NotificationType.INQUIRY_NEW,
    NotificationType.INQUIRY_WITHDRAWN,
    NotificationType.INQUIRY_STATUS,
  ],
};

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  async findMine(userId: string) {
    const [items, unread] = await Promise.all([
      this.notificationRepo.find({
        where: { user_id: userId },
        order: { created_at: 'DESC' },
        take: MAX_SHOWN,
      }),
      this.notificationRepo.countBy({ user_id: userId, read_at: IsNull() }),
    ]);
    return {
      unread,
      items: items.map((item) => ({
        id: item.id,
        financingId: item.financing_id,
        type: item.type,
        title: item.title,
        body: item.body,
        createdAt: item.created_at,
        isRead: item.read_at !== null,
      })),
    };
  }

  /** Samo obaveštenja sa otvorene strane; vraća koliko je ostalo novih. */
  async markRead(
    userId: string,
    scope: NotificationScope,
  ): Promise<{ unread: number }> {
    await this.notificationRepo.update(
      { user_id: userId, read_at: IsNull(), type: In(SCOPE_TYPES[scope]) },
      { read_at: new Date() },
    );
    return {
      unread: await this.notificationRepo.countBy({
        user_id: userId,
        read_at: IsNull(),
      }),
    };
  }
}
