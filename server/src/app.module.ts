import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { DocumentsModule } from './modules/documents/documents.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { AssetsModule } from './modules/assets/assets.module';
import { MarketModule } from './modules/market/market.module';
import { MaintenancesModule } from './modules/maintenances/maintenances.module';
import { FinancialProductsModule } from './modules/financial-products/financial-products.module';
import { CreditScoreModule } from './modules/credit-score/credit-score.module';
import { InvestmentsModule } from './modules/investments/investments.module';
import { PortfoliosModule } from './modules/portfolios/portfolios.module';
import { SimulationsModule } from './modules/simulations/simulations.module';
import { IndexRatesModule } from './modules/index-rates/index-rates.module';
import { ProvidersModule } from './modules/providers/providers.module';
import { AiAnalysisModule } from './modules/ai/ai.modules';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true,
      }),
      inject: [ConfigService],
    }),
    UsersModule,
    AuthModule,
    DocumentsModule,
    ProfilesModule,
    AssetsModule,
    MarketModule,
    MaintenancesModule,
    FinancialProductsModule,
    CreditScoreModule,
    InvestmentsModule,
    PortfoliosModule,
    SimulationsModule,
    IndexRatesModule,
    ProvidersModule,
    AiAnalysisModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }, AppService],
})
export class AppModule {}
