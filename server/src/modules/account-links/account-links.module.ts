import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountToken } from 'src/common/entities/account-token.entity';
import { MailModule } from 'src/common/mail/mail.module';
import { AccountLinksService } from './account-links.service';

@Module({
  imports: [TypeOrmModule.forFeature([AccountToken]), MailModule],
  providers: [AccountLinksService],
  exports: [AccountLinksService],
})
export class AccountLinksModule {}
