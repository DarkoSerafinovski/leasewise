import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Financing } from 'src/common/entities/financing.entity';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { UserRole } from 'src/common/entities/user.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { getFinancingStatus, toFinancingView } from '../../financing-view';
import { RefinancingOffersService } from '../../refinancing-offers.service';
import type { FinancingDto } from './financing.dto';

const MAX_PER_USER = 20;

@Injectable()
export class ManageFinancingsHandler {
  constructor(
    @InjectRepository(Financing)
    private readonly financingRepo: Repository<Financing>,
    @InjectRepository(IndexRate)
    private readonly indexRateRepo: Repository<IndexRate>,
    private readonly offers: RefinancingOffersService,
  ) {}

  async findMine(userId: string) {
    const financings = await this.financingRepo.find({
      where: { user_id: userId },
      relations: ['index_rate', 'user'],
      order: { created_at: 'DESC' },
    });
    if (financings.length === 0) return [];
    const offers = await this.offers.load();
    const now = new Date();
    return financings.map((financing) =>
      toFinancingView(
        financing,
        getFinancingStatus(financing, financing.user.role, offers, now),
      ),
    );
  }

  async findOneOrFail(id: string): Promise<Financing> {
    const financing = await this.financingRepo.findOneBy({ id });
    if (!financing) throw new EntityNotFoundException('Finansiranje');
    return financing;
  }

  async create(
    dto: FinancingDto,
    userId: string,
    role: string,
  ): Promise<{ id: string }> {
    if (
      (await this.financingRepo.countBy({ user_id: userId })) >= MAX_PER_USER
    ) {
      throw new BusinessValidationException(
        `Možete da pratite najviše ${MAX_PER_USER} finansiranja.`,
      );
    }
    const financing = this.financingRepo.create({ user_id: userId });
    return this.save(financing, dto, role);
  }

  /** Izmena je novo stanje na današnji dan. */
  update(
    financing: Financing,
    dto: FinancingDto,
    role: string,
  ): Promise<{ id: string }> {
    return this.save(financing, dto, role);
  }

  async remove(id: string): Promise<void> {
    await this.financingRepo.delete({ id });
  }

  private async save(
    financing: Financing,
    dto: FinancingDto,
    role: string,
  ): Promise<{ id: string }> {
    const index = dto.indexRateId
      ? await this.indexRateRepo.findOneBy({ id: dto.indexRateId })
      : null;
    if (dto.indexRateId && !index) {
      throw new EntityNotFoundException('Referentna stopa');
    }
    const now = new Date();
    Object.assign(financing, {
      name: dto.name,
      product_type: dto.productType,
      remaining_debt: dto.remainingDebt,
      months_left: dto.monthsLeft,
      annual_rate_pct: dto.annualRatePct,
      last_rate_pct: dto.annualRatePct,
      index_rate_id: index?.id ?? null,
      index_rate: index,
      index_value: index ? Number(index.current_value) : null,
      reference_date: now,
      email_alerts: dto.emailAlerts,
    });
    // Ono što korisnik odmah vidi na strani ne stiže i kao poruka.
    const { best } = getFinancingStatus(
      financing,
      role as UserRole,
      await this.offers.load(),
      now,
    );
    financing.refinancing_notified_at = best?.isWorthwhile ? now : null;
    const { id } = await this.financingRepo.save(financing);
    return { id };
  }
}
