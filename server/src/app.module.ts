import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from './modules/auth/guards/roles.guard';
import { DocumentsModule } from './modules/documents/documents.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { AssetsModule } from './modules/assets/assets.module';
import { MarketModule } from './modules/market/market.module';
import { MaintenancesModule } from './modules/maintenances/maintenances.module';
import { FinancialProductsModule } from './modules/financial-products/financial-products.module';
import { InvestmentsModule } from './modules/investments/investments.module';
import { PortfoliosModule } from './modules/portfolios/portfolios.module';
import { SimulationsModule } from './modules/simulations/simulations.module';
import { IndexRatesModule } from './modules/index-rates/index-rates.module';
import { ProvidersModule } from './modules/providers/providers.module';
import { AiAnalysisModule } from './modules/ai/ai.modules';
import { FinancialPlanModule } from './modules/financial-plan/financial-plan.module';
import { FinancingsModule } from './modules/financings/financings.module';
import { PartnersModule } from './modules/partners/partners.module';
import { PartnerPagesModule } from './modules/partner-pages/partner-pages.module';
import { InquiriesModule } from './modules/inquiries/inquiries.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { validateEnv } from './config/env.validation';
import { MIGRATIONS_GLOB } from './database/typeorm.options';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('DB_HOST'),
        port: configService.getOrThrow<number>('DB_PORT'),
        username: configService.getOrThrow<string>('DB_USERNAME'),
        password: configService.getOrThrow<string>('DB_PASSWORD'),
        database: configService.getOrThrow<string>('DB_DATABASE'),
        autoLoadEntities: true,
        // Korak 3A: šema ide kroz migracije (idempotentne, bezbedne i nad bazom
        // koju je ranije napravio synchronize). synchronize samo uz DB_SYNCHRONIZE=true.
        synchronize: configService.getOrThrow<boolean>('DB_SYNCHRONIZE'),
        migrations: [MIGRATIONS_GLOB],
        migrationsTableName: 'migrations',
        migrationsRun: configService.getOrThrow<boolean>('DB_MIGRATIONS_RUN'),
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
    InvestmentsModule,
    PortfoliosModule,
    SimulationsModule,
    IndexRatesModule,
    ProvidersModule,
    AiAnalysisModule,
    FinancingsModule,
    FinancialPlanModule,
    NotificationsModule,
    PartnersModule,
    PartnerPagesModule,
    InquiriesModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  providers: [
    // Order matters: JwtAuthGuard populates request.user before RolesGuard runs.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    AppService,
  ],
})
export class AppModule {}
