import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Korak 3A: bazna šema (stanje pre migracija AddUniqueToCategoryName,
 * 1B, 2A i 2B), generisana iz entiteta nad praznom bazom.
 *
 * - Čista baza: pravi sve tabele, a naredne migracije dodaju ostatak.
 * - Postojeća baza (ranije napravljena preko `synchronize: true`): tabela
 *   "users" već postoji, pa se migracija preskače (no-op) i samo se beleži
 *   u tabeli "migrations". Naredne migracije su idempotentne.
 */

export class InitialSchema1784216000000 implements MigrationInterface {
  name = 'InitialSchema1784216000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    if (await queryRunner.hasTable('users')) {
      return;
    }
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(
      `CREATE TABLE "market_depreciation" ("id" SERIAL NOT NULL, "category_name" character varying NOT NULL, "category" character varying(50) NOT NULL DEFAULT 'vehicle', "year_1_pct" numeric(5,4) NOT NULL, "annual_avg_pct" numeric(5,4) NOT NULL, "is_appreciation" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_155df212f9bfeb9198cdc4b949f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "maintenance_types" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "target_type" character varying(20) NOT NULL DEFAULT 'general', "description" character varying, CONSTRAINT "UQ_bdfc48092c5fd041c70323ab49b" UNIQUE ("name"), CONSTRAINT "PK_7f868901a28e71b21210280655b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "asset_maintenance" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "asset_id" uuid NOT NULL, "maintenance_type_id" integer NOT NULL, "frequency_months" integer NOT NULL, "estimated_cost" numeric(12,2) NOT NULL, CONSTRAINT "PK_e4d2b6acbd5c16ece4d4026ac59" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."insurances_insurance_type_enum" AS ENUM('Kasko', 'Obavezno', 'Osiguranje_Objekta')`,
    );
    await queryRunner.query(
      `CREATE TABLE "insurances" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "asset_id" uuid NOT NULL, "insurance_type" "public"."insurances_insurance_type_enum" NOT NULL, "annual_premium" numeric(12,2) NOT NULL, CONSTRAINT "PK_1a09d6f8e21d5eba4ad19d9ec0b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "properties" ("asset_id" uuid NOT NULL, "sq_meters" numeric NOT NULL, "location_zone" character varying NOT NULL, "estimated_monthly_rent" numeric(12,2), "annual_property_tax" numeric(12,2), "year_built" integer, CONSTRAINT "PK_51fd6018adef950592163be6a11" PRIMARY KEY ("asset_id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."features_category_enum" AS ENUM('vehicle_equipment', 'property_feature')`,
    );
    await queryRunner.query(
      `CREATE TABLE "features" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "category" "public"."features_category_enum" NOT NULL, CONSTRAINT "PK_5c1e336df2f4a7051e5bf08a941" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "asset_features" ("asset_id" uuid NOT NULL, "feature_id" integer NOT NULL, "price_impact" numeric(10,2) NOT NULL, CONSTRAINT "PK_de57ffb783df2792f67ab24e755" PRIMARY KEY ("asset_id", "feature_id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."assets_asset_type_enum" AS ENUM('vehicle', 'property')`,
    );
    await queryRunner.query(
      `CREATE TABLE "assets" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "base_price" numeric(12,2) NOT NULL, "currency" character varying NOT NULL DEFAULT 'EUR', "asset_type" "public"."assets_asset_type_enum" NOT NULL, "market_category_id" integer, CONSTRAINT "PK_da96729a8b113377cfb6a62439c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."vehicles_fuel_type_enum" AS ENUM('petrol', 'diesel', 'electric', 'hybrid')`,
    );
    await queryRunner.query(
      `CREATE TABLE "vehicles" ("asset_id" uuid NOT NULL, "make" character varying NOT NULL, "model" character varying NOT NULL, "production_year" integer NOT NULL, "fuel_type" "public"."vehicles_fuel_type_enum" NOT NULL, CONSTRAINT "PK_3763dddc753bfee05158ce06f7d" PRIMARY KEY ("asset_id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."individual_profile_employment_status_enum" AS ENUM('employed', 'self_employed', 'unemployed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "individual_profile" ("user_id" uuid NOT NULL, "first_name" character varying NOT NULL, "last_name" character varying NOT NULL, "jmbg" character varying NOT NULL, "employment_status" "public"."individual_profile_employment_status_enum" NOT NULL, "employment_start_date" TIMESTAMP, "is_permanently_employed" boolean, "monthly_net_income" numeric(15,2) NOT NULL DEFAULT '0', "external_monthly_debt" numeric(15,2) NOT NULL DEFAULT '0', CONSTRAINT "UQ_71556ec32903482bed1e1157cb2" UNIQUE ("jmbg"), CONSTRAINT "PK_c6bada8f6213b7a88f49eb55f06" PRIMARY KEY ("user_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "business_profile" ("user_id" uuid NOT NULL, "company_name" character varying NOT NULL, "pib" character varying NOT NULL, "registration_number" character varying NOT NULL, "annual_revenue" numeric(18,2) NOT NULL DEFAULT '0', "ebitda" numeric(18,2) NOT NULL DEFAULT '0', "external_monthly_debt" numeric(18,2) NOT NULL DEFAULT '0', "is_tax_payer" boolean NOT NULL DEFAULT false, "founded_date" TIMESTAMP NOT NULL, CONSTRAINT "UQ_3f3ee6461cdcfa398b566530f7c" UNIQUE ("pib"), CONSTRAINT "UQ_cf6b3d99f791527087d9c34c8be" UNIQUE ("registration_number"), CONSTRAINT "PK_ac7930edee92b8c552700b298e1" PRIMARY KEY ("user_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "document_types" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "code" character varying NOT NULL, "is_mandatory" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_803cd247b7c1c8d91b30a3eb210" UNIQUE ("name"), CONSTRAINT "UQ_5c46cecbae576329e689110cbb5" UNIQUE ("code"), CONSTRAINT "PK_d467d7eeb7c8ce216e90e8494aa" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."user_documents_status_enum" AS ENUM('pending', 'verified', 'rejected')`,
    );
    await queryRunner.query(
      `CREATE TABLE "user_documents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "doc_type_id" integer NOT NULL, "file_url" character varying NOT NULL, "status" "public"."user_documents_status_enum" NOT NULL DEFAULT 'pending', "rejection_reason" text, "uploaded_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_cea43819156528b63504c4afd4b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "experience_levels" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "access_level" integer NOT NULL, CONSTRAINT "UQ_cfce14a31c595a01aacafdac19b" UNIQUE ("name"), CONSTRAINT "PK_7c6d7f10970f0745d46eff2a081" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "risk_tolerances" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "max_risk_score" double precision NOT NULL, "description" text, CONSTRAINT "UQ_397e10e7f74d10d296c67fe3232" UNIQUE ("name"), CONSTRAINT "PK_686a64d8f2aa44160fd41c42af2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "investment_profiles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "risk_tolerance_id" integer NOT NULL, "experience_level_id" integer NOT NULL, "preferred_asset_classes" json, "last_test_date" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_f42cde6797d6755a82596fc927" UNIQUE ("user_id"), CONSTRAINT "PK_93f32798c3e119cc4047736eaf3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "credit_score_categories" ("id" SERIAL NOT NULL, "grade" character varying NOT NULL, "min_score_threshold" numeric(5,2) NOT NULL, "max_score_threshold" numeric(5,2) NOT NULL, "description" character varying NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_977bbbcd36ff8b64eaa5e922f41" UNIQUE ("grade"), CONSTRAINT "PK_4fbabba8188f173fe23fbab0527" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "index_rates" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(50) NOT NULL, "current_value" numeric(6,3) NOT NULL, "last_updated" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_cbd60ebcc1a273de82e77e4e45e" UNIQUE ("name"), CONSTRAINT "PK_5e36620d06419d9d74e844473b9" PRIMARY KEY ("id")); COMMENT ON COLUMN "index_rates"."current_value" IS 'Trenutna vrednost stope (npr. 3.895)'`,
    );
    await queryRunner.query(
      `CREATE TABLE "product_conditions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "product_id" uuid NOT NULL, "nominal_interest_rate" numeric(5,2) NOT NULL, "is_variable" boolean NOT NULL DEFAULT false, "index_rate_id" uuid, "margin" numeric(5,2) NOT NULL DEFAULT '0', "min_down_payment_pct" numeric(5,2) NOT NULL, "max_tenure_months" integer NOT NULL, "effective_interest_rate" numeric(5,2) NOT NULL, "processing_fee_pct" numeric(5,2) NOT NULL DEFAULT '1', "residual_value_pct" numeric(5,2) NOT NULL DEFAULT '0', CONSTRAINT "REL_9f8354fdab268850bdffd4a49f" UNIQUE ("product_id"), CONSTRAINT "PK_9bb389f7657797db59c54b2e8c1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "tax_shield_rules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "product_id" uuid NOT NULL, "vat_deductible_pct" numeric(5,2) NOT NULL DEFAULT '0', "expense_recognition_pct" numeric(5,2) NOT NULL DEFAULT '100', "depreciation_acceleration_allowed" boolean NOT NULL DEFAULT false, "is_off_balance_sheet" boolean NOT NULL DEFAULT false, CONSTRAINT "REL_172ca9ab4572c6277771ff4d83" UNIQUE ("product_id"), CONSTRAINT "PK_a9bdb57f72e4d4237987bbfc3d2" PRIMARY KEY ("id")); COMMENT ON COLUMN "tax_shield_rules"."vat_deductible_pct" IS 'Procenat PDV-a koji firma može da odbije (npr. 100.00 ili 0.00)'; COMMENT ON COLUMN "tax_shield_rules"."expense_recognition_pct" IS 'Procenat rate koji ulazi u trošak za porez na dobit'; COMMENT ON COLUMN "tax_shield_rules"."depreciation_acceleration_allowed" IS 'Da li proizvod dozvoljava ubrzanu amortizaciju'; COMMENT ON COLUMN "tax_shield_rules"."is_off_balance_sheet" IS 'Da li je zakup vanbilansna stavka (ne ulazi u dug firme)'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."product_eligibility_asset_type_enum" AS ENUM('vehicle', 'property')`,
    );
    await queryRunner.query(
      `CREATE TABLE "product_eligibility" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "asset_type" "public"."product_eligibility_asset_type_enum" NOT NULL, "min_asset_value" numeric(12,2), "max_asset_value" numeric(12,2), "max_asset_age" integer, "is_allowed" boolean NOT NULL DEFAULT true, "product_id" uuid, CONSTRAINT "PK_0dd5070a282062e5c1580ac3b67" PRIMARY KEY ("id")); COMMENT ON COLUMN "product_eligibility"."asset_type" IS 'Tip aseta na koji se pravilo odnosi'; COMMENT ON COLUMN "product_eligibility"."max_asset_age" IS 'Maksimalna dozvoljena starost aseta u godinama'`,
    );
    await queryRunner.query(
      `CREATE TABLE "providers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "logo_url" character varying, "website" character varying, CONSTRAINT "UQ_d735474e539e674ba3702eddc44" UNIQUE ("name"), CONSTRAINT "PK_af13fc2ebf382fe0dad2e4793aa" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."financial_products_product_type_enum" AS ENUM('CASH_LOAN', 'FINANCIAL_LEASE', 'OPERATING_LEASE', 'MORTGAGE')`,
    );
    await queryRunner.query(
      `CREATE TABLE "financial_products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "provider_id" uuid NOT NULL, "product_type" "public"."financial_products_product_type_enum" NOT NULL DEFAULT 'FINANCIAL_LEASE', "max_dti_allowed" numeric(5,2) NOT NULL, "currency" character varying(10) NOT NULL DEFAULT 'EUR', "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_737f7490f0ea1aa16a75cfa2ff7" PRIMARY KEY ("id")); COMMENT ON COLUMN "financial_products"."max_dti_allowed" IS 'Maksimalno opterećenje plate koje banka dozvoljava (npr. 0.40 za 40%)'`,
    );
    await queryRunner.query(
      `CREATE TABLE "credit_snapshots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "product_id" uuid NOT NULL, "score_category_id" integer NOT NULL, "net_income_at_time" numeric(12,2) NOT NULL, "total_debt_at_time" numeric(12,2) NOT NULL, "dti_ratio_at_time" numeric(5,2) NOT NULL, "max_approved_monthly_installment" numeric(12,2) NOT NULL, "is_eligible" boolean NOT NULL, "is_active_engagement" boolean NOT NULL DEFAULT 'false', "rejection_reason" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_4fce831640830b29c4acaf6aaa0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "instrument_yields" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "instrument_id" uuid NOT NULL, "avg_yield_5y" numeric(5,2) NOT NULL, "avg_yield_10y" numeric(5,2) NOT NULL, "avg_yield_20y" numeric(5,2) NOT NULL, "standard_deviation" numeric(5,2) NOT NULL, "worst_year_drawdown" numeric(5,2) NOT NULL, "last_updated" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_8fd401048ce26eafee34f96cc1" UNIQUE ("instrument_id"), CONSTRAINT "PK_fbe78c45df558a9507aa392532b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "market_correlations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "instrument_a_id" uuid NOT NULL, "instrument_b_id" uuid NOT NULL, "correlation_coefficient" numeric(3,2) NOT NULL, "last_calculated" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_f47da9fa5a7b83656e516f790b7" PRIMARY KEY ("id")); COMMENT ON COLUMN "market_correlations"."correlation_coefficient" IS 'Vrednost od -1.00 do 1.00'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."market_instruments_asset_class_enum" AS ENUM('EQUITY', 'FIXED_INCOME', 'COMMODITY', 'CASH', 'CRYPTO')`,
    );
    await queryRunner.query(
      `CREATE TABLE "market_instruments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticker" character varying NOT NULL, "name" character varying NOT NULL, "asset_class" "public"."market_instruments_asset_class_enum" NOT NULL, "expense_ratio_pct" numeric(5,3) NOT NULL DEFAULT '0', CONSTRAINT "UQ_b4f1a7c617c8f9485a0271d3588" UNIQUE ("ticker"), CONSTRAINT "PK_68d441c8ede5b8f8b4efd69b298" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "portfolio_compositions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "portfolio_id" uuid NOT NULL, "instrument_id" uuid NOT NULL, "allocation_pct" numeric(5,2) NOT NULL, CONSTRAINT "PK_7d912462bd39ee502372bc15aa5" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "investment_portfolios" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "is_active" boolean NOT NULL DEFAULT false, "currency" character varying NOT NULL DEFAULT 'EUR', "user_id" uuid NOT NULL, CONSTRAINT "PK_1cb5ee8eb3cd0b51248abab9396" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_auth_method_enum" AS ENUM('password', 'magic_link', 'biometric')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_role_enum" AS ENUM('admin', 'individual', 'business')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "email" character varying NOT NULL, "password_hash" character varying NOT NULL, "auth_method" "public"."users_auth_method_enum" NOT NULL DEFAULT 'password', "role" "public"."users_role_enum" NOT NULL, "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "self_funding_program" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "simulationId" uuid NOT NULL, "bufferMonths" integer NOT NULL, "bufferValue" numeric(12,2) NOT NULL, "isFullySelfSustained" boolean NOT NULL DEFAULT true, "depletedMonth" integer, CONSTRAINT "REL_c2dd2546cd4e9f22ac0e818f8f" UNIQUE ("simulationId"), CONSTRAINT "PK_7a9a42563a54250fc8d75a78691" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "simulation_results" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "simulationId" uuid NOT NULL, "assetPrice" numeric(12,2) NOT NULL, "monthlyPayment" numeric(10,2) NOT NULL, "totalDownPayment" numeric(12,2) NOT NULL, "totalInstallmentsPaid" numeric(12,2) NOT NULL, "totalInterest" numeric(12,2) NOT NULL, "totalPaidToBank" numeric(12,2) NOT NULL, "totalOutOfPocket" numeric(12,2) NOT NULL, "totalFromInvestments" numeric(12,2) NOT NULL, "initialPortfolioValue" numeric(12,2) NOT NULL, "finalPortfolioValue" numeric(12,2) NOT NULL, "portfolioProfit" numeric(12,2) NOT NULL, "netBenefit" numeric(12,2) NOT NULL, "message" character varying NOT NULL, CONSTRAINT "REL_44d180464670d9672c9609f39d" UNIQUE ("simulationId"), CONSTRAINT "PK_322b83262709e8860e10cd6d92c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "simulations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "asset_id" uuid NOT NULL, "financial_product_id" uuid NOT NULL, "portfolio_id" uuid, "down_payment_pct" numeric(5,2) NOT NULL, "loanTermMonths" integer NOT NULL, "simulationType" character varying(50) NOT NULL DEFAULT 'financed', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_c6d15083257a1c84ecd67423c30" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "asset_maintenance" ADD CONSTRAINT "FK_e3702529880963acb066345136a" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asset_maintenance" ADD CONSTRAINT "FK_ad7ee4e92123f66023d33315d0e" FOREIGN KEY ("maintenance_type_id") REFERENCES "maintenance_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "insurances" ADD CONSTRAINT "FK_fe58f6c2290da2156870c9c5c1e" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "properties" ADD CONSTRAINT "FK_51fd6018adef950592163be6a11" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asset_features" ADD CONSTRAINT "FK_7fabbf86471b80069ed707e21f3" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asset_features" ADD CONSTRAINT "FK_c7dac0832d659f2b2802ab60289" FOREIGN KEY ("feature_id") REFERENCES "features"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "assets" ADD CONSTRAINT "FK_2ecd383a99ccacff41040d8f796" FOREIGN KEY ("market_category_id") REFERENCES "market_depreciation"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" ADD CONSTRAINT "FK_3763dddc753bfee05158ce06f7d" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "individual_profile" ADD CONSTRAINT "FK_c6bada8f6213b7a88f49eb55f06" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "business_profile" ADD CONSTRAINT "FK_ac7930edee92b8c552700b298e1" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" ADD CONSTRAINT "FK_aa4b82a9943c65b5f622a6925b2" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" ADD CONSTRAINT "FK_1a50593fdda20e86f083a9eb443" FOREIGN KEY ("doc_type_id") REFERENCES "document_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" ADD CONSTRAINT "FK_f42cde6797d6755a82596fc927f" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" ADD CONSTRAINT "FK_9502e784a58617b567bcd19dc08" FOREIGN KEY ("risk_tolerance_id") REFERENCES "risk_tolerances"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" ADD CONSTRAINT "FK_6442d8c27bd099e07b2b36c7265" FOREIGN KEY ("experience_level_id") REFERENCES "experience_levels"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_conditions" ADD CONSTRAINT "FK_9f8354fdab268850bdffd4a49fa" FOREIGN KEY ("product_id") REFERENCES "financial_products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_conditions" ADD CONSTRAINT "FK_c369995a3daed7f4ff53b6c6d08" FOREIGN KEY ("index_rate_id") REFERENCES "index_rates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tax_shield_rules" ADD CONSTRAINT "FK_172ca9ab4572c6277771ff4d831" FOREIGN KEY ("product_id") REFERENCES "financial_products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_eligibility" ADD CONSTRAINT "FK_b2ad97f4ed8540ad1052fb87d1a" FOREIGN KEY ("product_id") REFERENCES "financial_products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "financial_products" ADD CONSTRAINT "FK_0c34f4ea1c8d5fc472cfc1e1941" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "credit_snapshots" ADD CONSTRAINT "FK_08e9992625301cd80fdf07605d5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "credit_snapshots" ADD CONSTRAINT "FK_8fc72254d3c078adf9bc7e6baec" FOREIGN KEY ("product_id") REFERENCES "financial_products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "credit_snapshots" ADD CONSTRAINT "FK_6e2be12c8c2329400fbd54045c6" FOREIGN KEY ("score_category_id") REFERENCES "credit_score_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "instrument_yields" ADD CONSTRAINT "FK_8fd401048ce26eafee34f96cc1f" FOREIGN KEY ("instrument_id") REFERENCES "market_instruments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "market_correlations" ADD CONSTRAINT "FK_d5fb426550b66c5aad6ee4fa8c5" FOREIGN KEY ("instrument_a_id") REFERENCES "market_instruments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "market_correlations" ADD CONSTRAINT "FK_3cb7b1a1088cf47e2aa5e806996" FOREIGN KEY ("instrument_b_id") REFERENCES "market_instruments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_compositions" ADD CONSTRAINT "FK_de4ccfb237480657022feb83d23" FOREIGN KEY ("portfolio_id") REFERENCES "investment_portfolios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_compositions" ADD CONSTRAINT "FK_01778d25dfcf4d5b3501bcb6ecc" FOREIGN KEY ("instrument_id") REFERENCES "market_instruments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_portfolios" ADD CONSTRAINT "FK_e5104f84b035cc01d5a65907516" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "self_funding_program" ADD CONSTRAINT "FK_c2dd2546cd4e9f22ac0e818f8fd" FOREIGN KEY ("simulationId") REFERENCES "simulations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" ADD CONSTRAINT "FK_44d180464670d9672c9609f39dd" FOREIGN KEY ("simulationId") REFERENCES "simulations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulations" ADD CONSTRAINT "FK_530c1c5e6ec7252a9a4ca93e266" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulations" ADD CONSTRAINT "FK_9a24082d5b95f4240974229f71f" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulations" ADD CONSTRAINT "FK_af85e5122aef902df6b47467b8b" FOREIGN KEY ("financial_product_id") REFERENCES "financial_products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulations" ADD CONSTRAINT "FK_214ad66f7b24a240b859aae3779" FOREIGN KEY ("portfolio_id") REFERENCES "investment_portfolios"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "simulations" DROP CONSTRAINT "FK_214ad66f7b24a240b859aae3779"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulations" DROP CONSTRAINT "FK_af85e5122aef902df6b47467b8b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulations" DROP CONSTRAINT "FK_9a24082d5b95f4240974229f71f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulations" DROP CONSTRAINT "FK_530c1c5e6ec7252a9a4ca93e266"`,
    );
    await queryRunner.query(
      `ALTER TABLE "simulation_results" DROP CONSTRAINT "FK_44d180464670d9672c9609f39dd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "self_funding_program" DROP CONSTRAINT "FK_c2dd2546cd4e9f22ac0e818f8fd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_portfolios" DROP CONSTRAINT "FK_e5104f84b035cc01d5a65907516"`,
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_compositions" DROP CONSTRAINT "FK_01778d25dfcf4d5b3501bcb6ecc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_compositions" DROP CONSTRAINT "FK_de4ccfb237480657022feb83d23"`,
    );
    await queryRunner.query(
      `ALTER TABLE "market_correlations" DROP CONSTRAINT "FK_3cb7b1a1088cf47e2aa5e806996"`,
    );
    await queryRunner.query(
      `ALTER TABLE "market_correlations" DROP CONSTRAINT "FK_d5fb426550b66c5aad6ee4fa8c5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "instrument_yields" DROP CONSTRAINT "FK_8fd401048ce26eafee34f96cc1f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "credit_snapshots" DROP CONSTRAINT "FK_6e2be12c8c2329400fbd54045c6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "credit_snapshots" DROP CONSTRAINT "FK_8fc72254d3c078adf9bc7e6baec"`,
    );
    await queryRunner.query(
      `ALTER TABLE "credit_snapshots" DROP CONSTRAINT "FK_08e9992625301cd80fdf07605d5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "financial_products" DROP CONSTRAINT "FK_0c34f4ea1c8d5fc472cfc1e1941"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_eligibility" DROP CONSTRAINT "FK_b2ad97f4ed8540ad1052fb87d1a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tax_shield_rules" DROP CONSTRAINT "FK_172ca9ab4572c6277771ff4d831"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_conditions" DROP CONSTRAINT "FK_c369995a3daed7f4ff53b6c6d08"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_conditions" DROP CONSTRAINT "FK_9f8354fdab268850bdffd4a49fa"`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" DROP CONSTRAINT "FK_6442d8c27bd099e07b2b36c7265"`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" DROP CONSTRAINT "FK_9502e784a58617b567bcd19dc08"`,
    );
    await queryRunner.query(
      `ALTER TABLE "investment_profiles" DROP CONSTRAINT "FK_f42cde6797d6755a82596fc927f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" DROP CONSTRAINT "FK_1a50593fdda20e86f083a9eb443"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_documents" DROP CONSTRAINT "FK_aa4b82a9943c65b5f622a6925b2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "business_profile" DROP CONSTRAINT "FK_ac7930edee92b8c552700b298e1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "individual_profile" DROP CONSTRAINT "FK_c6bada8f6213b7a88f49eb55f06"`,
    );
    await queryRunner.query(
      `ALTER TABLE "vehicles" DROP CONSTRAINT "FK_3763dddc753bfee05158ce06f7d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "assets" DROP CONSTRAINT "FK_2ecd383a99ccacff41040d8f796"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asset_features" DROP CONSTRAINT "FK_c7dac0832d659f2b2802ab60289"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asset_features" DROP CONSTRAINT "FK_7fabbf86471b80069ed707e21f3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "properties" DROP CONSTRAINT "FK_51fd6018adef950592163be6a11"`,
    );
    await queryRunner.query(
      `ALTER TABLE "insurances" DROP CONSTRAINT "FK_fe58f6c2290da2156870c9c5c1e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asset_maintenance" DROP CONSTRAINT "FK_ad7ee4e92123f66023d33315d0e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asset_maintenance" DROP CONSTRAINT "FK_e3702529880963acb066345136a"`,
    );
    await queryRunner.query(`DROP TABLE "simulations"`);
    await queryRunner.query(`DROP TABLE "simulation_results"`);
    await queryRunner.query(`DROP TABLE "self_funding_program"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
    await queryRunner.query(`DROP TYPE "public"."users_auth_method_enum"`);
    await queryRunner.query(`DROP TABLE "investment_portfolios"`);
    await queryRunner.query(`DROP TABLE "portfolio_compositions"`);
    await queryRunner.query(`DROP TABLE "market_instruments"`);
    await queryRunner.query(
      `DROP TYPE "public"."market_instruments_asset_class_enum"`,
    );
    await queryRunner.query(`DROP TABLE "market_correlations"`);
    await queryRunner.query(`DROP TABLE "instrument_yields"`);
    await queryRunner.query(`DROP TABLE "credit_snapshots"`);
    await queryRunner.query(`DROP TABLE "financial_products"`);
    await queryRunner.query(
      `DROP TYPE "public"."financial_products_product_type_enum"`,
    );
    await queryRunner.query(`DROP TABLE "providers"`);
    await queryRunner.query(`DROP TABLE "product_eligibility"`);
    await queryRunner.query(
      `DROP TYPE "public"."product_eligibility_asset_type_enum"`,
    );
    await queryRunner.query(`DROP TABLE "tax_shield_rules"`);
    await queryRunner.query(`DROP TABLE "product_conditions"`);
    await queryRunner.query(`DROP TABLE "index_rates"`);
    await queryRunner.query(`DROP TABLE "credit_score_categories"`);
    await queryRunner.query(`DROP TABLE "investment_profiles"`);
    await queryRunner.query(`DROP TABLE "risk_tolerances"`);
    await queryRunner.query(`DROP TABLE "experience_levels"`);
    await queryRunner.query(`DROP TABLE "user_documents"`);
    await queryRunner.query(`DROP TYPE "public"."user_documents_status_enum"`);
    await queryRunner.query(`DROP TABLE "document_types"`);
    await queryRunner.query(`DROP TABLE "business_profile"`);
    await queryRunner.query(`DROP TABLE "individual_profile"`);
    await queryRunner.query(
      `DROP TYPE "public"."individual_profile_employment_status_enum"`,
    );
    await queryRunner.query(`DROP TABLE "vehicles"`);
    await queryRunner.query(`DROP TYPE "public"."vehicles_fuel_type_enum"`);
    await queryRunner.query(`DROP TABLE "assets"`);
    await queryRunner.query(`DROP TYPE "public"."assets_asset_type_enum"`);
    await queryRunner.query(`DROP TABLE "asset_features"`);
    await queryRunner.query(`DROP TABLE "features"`);
    await queryRunner.query(`DROP TYPE "public"."features_category_enum"`);
    await queryRunner.query(`DROP TABLE "properties"`);
    await queryRunner.query(`DROP TABLE "insurances"`);
    await queryRunner.query(
      `DROP TYPE "public"."insurances_insurance_type_enum"`,
    );
    await queryRunner.query(`DROP TABLE "asset_maintenance"`);
    await queryRunner.query(`DROP TABLE "maintenance_types"`);
    await queryRunner.query(`DROP TABLE "market_depreciation"`);
  }
}
