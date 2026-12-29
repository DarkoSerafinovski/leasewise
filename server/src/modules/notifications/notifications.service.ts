import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Notification } from 'src/common/entities/notification.entity';

const MAX_SHOWN = 20;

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

  async markAllRead(userId: string): Promise<void> {
    await this.notificationRepo.update(
      { user_id: userId, read_at: IsNull() },
      { read_at: new Date() },
    );
  }
}
