import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/common/entities/user.entity';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { UserFinancialContextService } from './user-financial-context.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, InvestmentProfile])],
  providers: [UserFinancialContextService],
  exports: [UserFinancialContextService],
})
export class UserContextModule {}
