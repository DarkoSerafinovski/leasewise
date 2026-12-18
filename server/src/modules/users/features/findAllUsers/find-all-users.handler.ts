import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../../../common/entities/user.entity';
import { GetUsersFilterDto } from './find-all-users-filter.dto';

@Injectable()
export class FindAllUsersHandler {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async execute(filters: GetUsersFilterDto) {
    const query = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.individualProfile', 'ind')
      .leftJoinAndSelect('user.businessProfile', 'biz')
      .where('user.role != :adminRole', { adminRole: 'admin' });

    if (filters.email)
      query.andWhere('user.email ILIKE :email', {
        email: `%${filters.email}%`,
      });

    if (filters.role)
      query.andWhere('user.role = :role', { role: filters.role });

    if (filters.isActive !== undefined)
      query.andWhere('user.isActive = :isActive', {
        isActive: filters.isActive,
      });

    if (filters.first_name)
      query.andWhere('ind.first_name ILIKE :fn', {
        fn: `%${filters.first_name}%`,
      });

    if (filters.last_name)
      query.andWhere('ind.last_name ILIKE :ln', {
        ln: `%${filters.last_name}%`,
      });

    if (filters.employment_status)
      query.andWhere('ind.employment_status = :status', {
        status: filters.employment_status,
      });

    if (filters.is_permanently_employed !== undefined)
      query.andWhere('ind.is_permanently_employed = :isPermanent', {
        isPermanent: filters.is_permanently_employed,
      });

    if (filters.min_monthly_income)
      query.andWhere('ind.monthly_net_income >= :minInc', {
        minInc: filters.min_monthly_income,
      });

    if (filters.max_monthly_income)
      query.andWhere('ind.monthly_net_income <= :maxInc', {
        maxInc: filters.max_monthly_income,
      });

    if (filters.company_name)
      query.andWhere('biz.company_name ILIKE :cn', {
        cn: `%${filters.company_name}%`,
      });

    if (filters.is_tax_payer !== undefined)
      query.andWhere('biz.is_tax_payer = :payer', {
        payer: filters.is_tax_payer,
      });

    if (filters.min_annual_revenue)
      query.andWhere('biz.annual_revenue >= :minRev', {
        minRev: filters.min_annual_revenue,
      });

    if (filters.max_annual_revenue)
      query.andWhere('biz.annual_revenue <= :maxRev', {
        maxRev: filters.max_annual_revenue,
      });

    if (filters.min_ebitda)
      query.andWhere('biz.ebitda >= :minEbi', {
        minEbi: filters.min_ebitda,
      });

    const limit = filters.per_page || 10;
    const page = filters.page || 1;
    const skip = (page - 1) * limit;

    query.skip(skip).take(limit);

    const order = filters.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    if (
      filters.sortBy === 'monthly_net_income' ||
      filters.sortBy === 'first_name' ||
      filters.sortBy === 'last_name'
    ) {
      query.orderBy(`ind.${filters.sortBy}`, order);
    } else if (
      filters.sortBy === 'annual_revenue' ||
      filters.sortBy === 'company_name' ||
      filters.sortBy === 'ebitda'
    ) {
      query.orderBy(`biz.${filters.sortBy}`, order);
    } else {
      const sortField = filters.sortBy
        ? `user.${filters.sortBy}`
        : 'user.created_at';

      query.orderBy(sortField, order);
    }

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
