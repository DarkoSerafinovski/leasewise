import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from 'src/common/entities/notification.entity';
import { MyNotificationsController } from './features/myNotifications/my-notifications.controller';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [TypeOrmModule.forFeature([Notification])],
  controllers: [MyNotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}
