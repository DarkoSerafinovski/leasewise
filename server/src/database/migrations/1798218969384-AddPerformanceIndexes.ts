import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Korak 3A: indeksi na spoljne ključeve i kolone za filtriranje (user_id,
 * asset_type, is_active, status, ...). PostgreSQL ne indeksira FK automatski.
 * Imena su eksplicitna (@Index u entitetima), a migracija je idempotentna
 * (IF [NOT] EXISTS), pa radi i nad bazom koju je napravio synchronize.
 */

export class AddPerformanceIndexes1798218969384 implements MigrationInterface {
  name = 'AddPerformanceIndexes1798218969384';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_user_documents_status" ON "user_documents" ("status") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_user_documents_user_id" ON "user_documents" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_product_conditions_index_rate_id" ON "product_conditions" ("index_rate_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_asset_maintenance_asset_id" ON "asset_maintenance" ("asset_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_insurances_asset_id" ON "insurances" ("asset_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_asset_features_feature_id" ON "asset_features" ("feature_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_assets_market_category_id" ON "assets" ("market_category_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_assets_asset_type" ON "assets" ("asset_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_product_eligibility_asset_type" ON "product_eligibility" ("asset_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_product_eligibility_product_id" ON "product_eligibility" ("product_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_financial_products_provider_id" ON "financial_products" ("provider_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_financial_products_is_active" ON "financial_products" ("is_active") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_credit_snapshots_score_category_id" ON "credit_snapshots" ("score_category_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_credit_snapshots_product_id" ON "credit_snapshots" ("product_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_credit_snapshots_user_id_active" ON "credit_snapshots" ("user_id", "is_active_engagement") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_market_correlations_instrument_b_id" ON "market_correlations" ("instrument_b_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_market_correlations_instruments" ON "market_correlations" ("instrument_a_id", "instrument_b_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_portfolio_compositions_instrument_id" ON "portfolio_compositions" ("instrument_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_portfolio_compositions_portfolio_id" ON "portfolio_compositions" ("portfolio_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_investment_portfolios_user_id_active" ON "investment_portfolios" ("user_id", "is_active") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_users_role" ON "users" ("role") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_simulations_portfolio_id" ON "simulations" ("portfolio_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_simulations_financial_product_id" ON "simulations" ("financial_product_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_simulations_asset_id" ON "simulations" ("asset_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_simulations_user_id" ON "simulations" ("user_id") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_simulations_user_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_simulations_asset_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_simulations_financial_product_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_simulations_portfolio_id"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_users_role"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_investment_portfolios_user_id_active"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_portfolio_compositions_portfolio_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_portfolio_compositions_instrument_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_market_correlations_instruments"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_market_correlations_instrument_b_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_credit_snapshots_user_id_active"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_credit_snapshots_product_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_credit_snapshots_score_category_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_financial_products_is_active"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_financial_products_provider_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_product_eligibility_product_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_product_eligibility_asset_type"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_assets_asset_type"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_assets_market_category_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_asset_features_feature_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_insurances_asset_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_asset_maintenance_asset_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_product_conditions_index_rate_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_user_documents_user_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_user_documents_status"`,
    );
  }
}
