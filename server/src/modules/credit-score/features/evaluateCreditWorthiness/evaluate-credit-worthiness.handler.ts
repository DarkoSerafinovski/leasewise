import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../../../common/entities/user.entity';
import { CreditSnapshot } from 'src/common/entities/credit-snapshot.entity';
import { CreditScoreCategory } from 'src/common/entities/credit-score-category.entity';
import { EvaluateCreditDto } from './evaluate-credit-worthiness.dto';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class EvaluateCreditWorthinessHandler {
  constructor(
    @InjectRepository(CreditSnapshot)
    private readonly snapshotRepo: Repository<CreditSnapshot>,
    @InjectRepository(CreditScoreCategory)
    private readonly categoryRepo: Repository<CreditScoreCategory>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(FinancialProduct)
    private readonly productRepo: Repository<FinancialProduct>,
  ) {}

  async execute(
    userId: string,
    dto: EvaluateCreditDto,
  ): Promise<CreditSnapshot> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['individualProfile', 'businessProfile'],
    });

    if (!user) {
      throw new EntityNotFoundException('Korisnik', userId);
    }

    const product = await this.productRepo.findOne({
      where: { id: dto.productId },
      relations: ['conditions', 'tax_rules', 'eligibility_rules'],
    });

    if (!product) {
      throw new EntityNotFoundException('Finansijski proizvod', dto.productId);
    }

    if (
      user.individualProfile &&
      !user.individualProfile.is_permanently_employed
    ) {
      return await this.saveRejectedSnapshot(
        user.id,
        product,
        'Klijent mora biti zaposlen na neodređeno vreme.',
      );
    }

    const rule = product.eligibility_rules?.[0];
    if (rule) {
      if (
        dto.requestedAmount < Number(rule.min_asset_value) ||
        dto.requestedAmount > Number(rule.max_asset_value)
      ) {
        throw new BusinessValidationException(
          `Iznos mora biti između ${rule.min_asset_value} i ${rule.max_asset_value} ${product.currency}`,
        );
      }
    }

    let netIncomeAtTime = 0;
    let externalDebt = 0;

    if (user.individualProfile) {
      netIncomeAtTime = Number(user.individualProfile.monthly_net_income);
      externalDebt = Number(user.individualProfile.external_monthly_debt);
    } else if (user.businessProfile) {
      netIncomeAtTime = Number(user.businessProfile.ebitda) / 12;
      externalDebt = Number(user.businessProfile.external_monthly_debt);
    }

    const principal = dto.requestedAmount - dto.downPaymentAmount;
    const monthlyRate =
      Number(product.conditions.effective_interest_rate) / 100 / 12;
    const n = dto.tenureMonths;

    const simulatedInstallment =
      (principal * (monthlyRate * Math.pow(1 + monthlyRate, n))) /
      (Math.pow(1 + monthlyRate, n) - 1);

    const internalActiveDebt = await this.calculateInternalActiveDebt(userId);
    const totalDebtAtTime =
      externalDebt + internalActiveDebt + simulatedInstallment;
    const dtiRatio = (totalDebtAtTime / netIncomeAtTime) * 100;
    const maxAllowedDti = Number(product.max_dti_allowed) * 100;

    const category = await this.determineCategory(dtiRatio);

    let rejectionReason: string | undefined;
    if (dtiRatio > maxAllowedDti) {
      rejectionReason = `Prekoračen limit zaduženja. Maksimalno dozvoljeno: ${maxAllowedDti}%, Vaše trenutno opterećenje: ${dtiRatio.toFixed(2)}%. Valuta proizvoda: ${product.currency}`;
    }

    const snapshot = this.snapshotRepo.create({
      user_id: userId,
      product_id: product.id,
      score_category_id: category.id,
      net_income_at_time: netIncomeAtTime,
      total_debt_at_time: totalDebtAtTime,
      dti_ratio_at_time: dtiRatio,
      max_approved_monthly_installment: simulatedInstallment,
      is_eligible: dtiRatio <= maxAllowedDti,
      is_active_engagement: false,
      rejection_reason: rejectionReason,
    });

    return await this.snapshotRepo.save(snapshot);
  }

  private async determineCategory(dti: number): Promise<CreditScoreCategory> {
    const categories = await this.categoryRepo.find();
    return (
      categories.find((c) => dti <= c.max_score_threshold) ||
      categories[categories.length - 1]
    );
  }

  private async saveRejectedSnapshot(
    userId: string,
    product: any,
    reason: string,
  ): Promise<CreditSnapshot> {
    const worstCategory = await this.categoryRepo.findOne({
      order: { max_score_threshold: 'DESC' },
    });

    const snapshot = this.snapshotRepo.create({
      user_id: userId,
      product_id: product.id,
      score_category_id: worstCategory?.id || 1,
      net_income_at_time: 0,
      total_debt_at_time: 0,
      dti_ratio_at_time: 100,
      max_approved_monthly_installment: 0,
      is_eligible: false,
      is_active_engagement: false,
      rejection_reason: reason,
    });

    return await this.snapshotRepo.save(snapshot);
  }

  private async calculateInternalActiveDebt(userId: string): Promise<number> {
    const activeScores = await this.snapshotRepo.find({
      where: { user_id: userId, is_active_engagement: true },
    });
    return activeScores.reduce(
      (sum, score) => sum + Number(score.max_approved_monthly_installment),
      0,
    );
  }
}
