import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User } from './common/entities/user.entity';
import { IndividualProfile } from './common/entities/individual-profile.entity';
import { BusinessProfile } from './common/entities/business-profile.entity';
import { UserDocument } from './common/entities/user-document.entity';
import { AssetMaintenance } from './common/entities/asset-maintenance.entity';
import { CreditScoreCategory } from './common/entities/credit-score-category.entity';
import { CreditSnapshot } from './common/entities/credit-snapshot.entity';
import { ExperienceLevel } from './common/entities/experience-levels.entity';
import { Insurance } from './common/entities/insurance.entity';
import { InvestmentPortfolio } from './common/entities/investment-portfolio.entity';
import { InvestmentProfile } from './common/entities/investment-profile.entity';
import { MaintenanceType } from './common/entities/maintenance-type.entity';
import { MarketDepreciation } from './common/entities/market-depreciation.entity';
import { PortfolioComposition } from './common/entities/portfolio-composition.entity';
import { RiskTolerance } from './common/entities/risk-tolerances.entity';
import { SelfFundingProgram } from './common/entities/self-funding-program.entity';
import { Simulation } from './common/entities/simulation.entity';
import { DocumentType } from './common/entities/document-types.entity';
import { AssetFeature } from './common/entities/asset-feature-entity';
import { Asset } from './common/entities/asset.entity';
import { Feature } from './common/entities/features.entity';
import { Property } from './common/entities/property.entity';
import { Vehicle } from './common/entities/vehicles.entity';
import { InstrumentYield } from './common/entities/instrument-yield.entity';
import { MarketCorrelation } from './common/entities/market-correlations.entity';
import { MarketInstrument } from './common/entities/market-instrument.entity';
import { FinancialProduct } from './common/entities/financial-product.entity';
import { IndexRate } from './common/entities/index-rate.entity';
import { ProductCondition } from './common/entities/product-condition.entity';
import { ProductEligibility } from './common/entities/product-eligibility.entity';
import { Provider } from './common/entities/provider.entity';
import { TaxShieldRule } from './common/entities/tax-shield-rule.entity';

dotenv.config(); // Učitava .env fajl

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [
    User,
    IndividualProfile,
    BusinessProfile,
    UserDocument,
    AssetFeature,
    AssetMaintenance,
    Asset,
    CreditScoreCategory,
    CreditSnapshot,
    DocumentType,
    ExperienceLevel,
    Feature,
    FinancialProduct,
    IndexRate,
    InstrumentYield,
    Insurance,
    InvestmentPortfolio,
    InvestmentProfile,
    MaintenanceType,
    MarketCorrelation,
    MarketDepreciation,
    MarketInstrument,
    PortfolioComposition,
    ProductCondition,
    ProductEligibility,
    Property,
    Provider,
    RiskTolerance,
    SelfFundingProgram,
    Simulation,
    TaxShieldRule,
    Vehicle,
  ],
  synchronize: true, // Kao u AppModule
});
