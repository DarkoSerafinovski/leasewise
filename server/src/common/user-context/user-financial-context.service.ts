import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from 'src/common/entities/user.entity';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { getHorizonMonths, isQuizExpired } from 'src/common/finance/risk-quiz';
import { isIncomeVerified } from 'src/common/finance/income-proof';
import type { EmploymentFacts } from 'src/common/finance/readiness';
import {
  resolveIncomeAndExternalDebt,
  type IncomeAndDebt,
  type InvestmentProfileSnapshot,
} from 'src/common/finance/suitability';

/**
 * Finansijski kontekst korisnika za personalizaciju (Korak 2A): prihod i
 * zaduženja sa profila i investicioni profil. Svaki deo može da izostane, a pozivaoci tada rade kao ranije.
 */
export interface UserFinancialContext {
  userId: string;
  role: UserRole;
  income: IncomeAndDebt;
  /** Ušteđevina sa profila; `null` kada nije uneta. */
  savings: number | null;
  /** Firma je obveznik PDV-a (samo za pravna lica). */
  isVatPayer: boolean;
  profile: InvestmentProfileSnapshot | null;
  /** Staž, ugovor ili starost firme; `null` bez profila. */
  employment: EmploymentFacts | null;
  /** Prihod sa profila je potvrđen dokumentom. */
  incomeVerified: boolean;
}

function getEmploymentFacts({
  individualProfile: person,
  businessProfile: company,
}: User): EmploymentFacts | null {
  if (person) {
    return {
      kind: person.employment_status as EmploymentFacts['kind'],
      since: person.employment_start_date
        ? new Date(person.employment_start_date)
        : null,
      isPermanent: Boolean(person.is_permanently_employed),
      hasLoss: false,
    };
  }
  if (!company) return null;
  return {
    kind: 'business',
    since: company.founded_date ? new Date(company.founded_date) : null,
    isPermanent: false,
    hasLoss: Number(company.net_profit ?? 0) < 0,
  };
}

@Injectable()
export class UserFinancialContextService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(InvestmentProfile)
    private readonly profileRepo: Repository<InvestmentProfile>,
  ) {}

  /** Vraća null ako korisnik ne postoji. */
  async load(userId: string): Promise<UserFinancialContext | null> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['individualProfile', 'businessProfile', 'documents'],
    });
    if (!user) return null;

    const profile = await this.profileRepo.findOne({
      where: { user_id: userId },
      relations: ['risk_tolerance', 'experience_level'],
    });

    const savings = (user.individualProfile ?? user.businessProfile)?.savings;

    return {
      userId,
      employment: getEmploymentFacts(user),
      incomeVerified: isIncomeVerified(user),
      role: user.role,
      income: resolveIncomeAndExternalDebt(user),
      savings: savings == null ? null : Number(savings),
      isVatPayer:
        user.role === UserRole.BUSINESS &&
        Boolean(user.businessProfile?.is_tax_payer),
      profile:
        profile && profile.risk_tolerance && profile.experience_level
          ? {
              riskToleranceName: profile.risk_tolerance.name,
              maxRiskScore: Number(profile.risk_tolerance.max_risk_score),
              experienceName: profile.experience_level.name,
              accessLevel: Number(profile.experience_level.access_level),
              horizonMonths: getHorizonMonths(profile.horizon),
              lossCapacity: profile.loss_capacity,
              isExpired: isQuizExpired(profile.last_test_date),
            }
          : null,
    };
  }
}
