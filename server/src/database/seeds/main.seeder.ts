import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import UserSeeder from './user.seeder';
import ProfileSeeder from './profile.seeder';
import DocumentTypeSeeder from './document-type.seeder';
import UserDocumentSeeder from './user-document.seeder';
import ExperienceLevelSeeder from './experience-levels.seeder';
import RiskToleranceSeeder from './risk-tolerance.seeder';
import InvestmentProfileSeeder from './investment-profile.seeder';
import ProviderSeeder from './provider.seeder';
import FinancialProductSeeder from './financial-product.seeder';
import TaxShieldRuleSeeder from './tax-shield-rules.seeder';
import ProductEligibilitySeeder from './product-eligibility.seeder';
import IndexRateSeeder from './index-rate-seeder';
import ProductConditionSeeder from './product-condition.seeder';
import CreditScoreCategorySeeder from './credit-score-category.seeder';
import CreditSnapshotSeeder from './credit-snapshot-seeder';
import AssetSeeder from './asset.seeder';
import MarketDepreciationSeeder from './market-depreciation.seeder';
import FeatureSeeder from './feature.seeder';
import AssetFeatureSeeder from './asset-feature.seeder';
import InsuranceSeeder from './insurance.seeder';
import MaintenanceTypeSeeder from './maintenance-type.seeder';
import AssetMaintenanceSeeder from './asset-maintenance.seeder';
import InvestmentPortfolioSeeder from './investment-portfolio.seeder';
import SelfFundingProgramSeeder from './self-funding-program.seeder';
import MarketInstrumentSeeder from './market-instrument.seeder';
import PortfolioCompositionSeeder from './portfolio-composition.seeder';
import MarketCorrelationSeeder from './market-correlation.seeder';
import SimulationSeeder from './simulation.seeder';

export default class MainSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    await dataSource.query('TRUNCATE "simulations" RESTART IDENTITY CASCADE;');

    await dataSource.query(
      'TRUNCATE "credit_snapshots" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query(
      'TRUNCATE "credit_score_categories" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "investment_profiles" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "risk_tolerances" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "experience_levels" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "user_documents" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "document_types" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query(
      'TRUNCATE "portfolio_compositions" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "market_correlations" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query(
      'TRUNCATE "instrument_yields" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "market_instruments" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query(
      'TRUNCATE "self_funding_programs" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query(
      'TRUNCATE "investment_portfolios" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query(
      'TRUNCATE "individual_profile" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "business_profile" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query('TRUNCATE "users" RESTART IDENTITY CASCADE;');

    await dataSource.query(
      'TRUNCATE "product_conditions" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "product_eligibility" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "tax_shield_rules" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query(
      'TRUNCATE "financial_products" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query('TRUNCATE "providers" RESTART IDENTITY CASCADE;');
    await dataSource.query('TRUNCATE "index_rates" RESTART IDENTITY CASCADE;');

    await dataSource.query('TRUNCATE "vehicles" RESTART IDENTITY CASCADE;');
    await dataSource.query('TRUNCATE "properties" RESTART IDENTITY CASCADE;');
    await dataSource.query(
      'TRUNCATE "asset_features" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query('TRUNCATE "insurances" RESTART IDENTITY CASCADE;');
    await dataSource.query('TRUNCATE "features" RESTART IDENTITY CASCADE;');
    await dataSource.query(
      'TRUNCATE "asset_maintenance" RESTART IDENTITY CASCADE;',
    );
    await dataSource.query('TRUNCATE "assets" RESTART IDENTITY CASCADE;');
    await dataSource.query(
      'TRUNCATE "maintenance_types" RESTART IDENTITY CASCADE;',
    );

    await dataSource.query(
      'TRUNCATE "market_depreciation" RESTART IDENTITY CASCADE;',
    );

    await new UserSeeder().run(dataSource);
    await new ProfileSeeder().run(dataSource);
    await new DocumentTypeSeeder().run(dataSource);
    await new UserDocumentSeeder().run(dataSource);
    await new CreditScoreCategorySeeder().run(dataSource);
    await new ExperienceLevelSeeder().run(dataSource);
    await new RiskToleranceSeeder().run(dataSource);
    await new InvestmentProfileSeeder().run(dataSource);
    await new IndexRateSeeder().run(dataSource);
    await new ProviderSeeder().run(dataSource);
    await new FinancialProductSeeder().run(dataSource);
    await new TaxShieldRuleSeeder().run(dataSource);
    await new ProductEligibilitySeeder().run(dataSource);
    await new ProductConditionSeeder().run(dataSource);
    await new CreditSnapshotSeeder().run(dataSource);

    await new MarketDepreciationSeeder().run(dataSource);
    await new AssetSeeder().run(dataSource);
    await new FeatureSeeder().run(dataSource);
    await new AssetFeatureSeeder().run(dataSource);
    await new InsuranceSeeder().run(dataSource);

    await new MaintenanceTypeSeeder().run(dataSource);
    await new AssetMaintenanceSeeder().run(dataSource);

    await new InvestmentPortfolioSeeder().run(dataSource);
    await new SelfFundingProgramSeeder().run(dataSource);
    await new MarketInstrumentSeeder().run(dataSource);
    await new PortfolioCompositionSeeder().run(dataSource);
    await new MarketCorrelationSeeder().run(dataSource);
    await new SimulationSeeder().run(dataSource);

    console.log('MainSeeder: All seeds finished successfully!');
  }
}
