import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PartnerPage } from 'src/common/entities/partner-page.entity';
import { User } from 'src/common/entities/user.entity';
import { Repository, type FindOptionsWhere } from 'typeorm';
import { toSlug } from './slug';

const MAX_SLUG_ATTEMPTS = 20;

/** Pronalazi stranu kojom korisnik upravlja i pravi je kada još ne postoji. */
@Injectable()
export class PartnerPagesService {
  constructor(
    @InjectRepository(PartnerPage)
    private readonly pageRepo: Repository<PartnerPage>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  /** Vlasništvo se čita iz baze, nikad iz zahteva ni iz JWT-a. */
  async findOwn(userId: string): Promise<PartnerPage> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: { provider: true, salonPage: true },
    });
    if (user?.salonPage) return user.salonPage;
    if (!user?.provider) {
      throw new ForbiddenException(
        'Nalog nije povezan ni sa kućom ni sa salonom.',
      );
    }
    const { id, name } = user.provider;
    return this.findOrCreate({ provider_id: id }, name, { provider_id: id });
  }

  /** Dva zaposlena u istom salonu dele stranu, pa se salon traži po nazivu. */
  async findOrCreateSalon(name: string): Promise<PartnerPage> {
    const existing = await this.pageRepo
      .createQueryBuilder('page')
      .where('LOWER(page.salon_name) = LOWER(:name)', { name })
      .getOne();
    return existing ?? this.create(name, { salon_name: name });
  }

  private async findOrCreate(
    where: FindOptionsWhere<PartnerPage>,
    name: string,
    values: Partial<PartnerPage>,
  ): Promise<PartnerPage> {
    const relations = { provider: true };
    const existing = await this.pageRepo.findOne({ where, relations });
    if (existing) return existing;
    try {
      await this.create(name, values);
    } catch (error) {
      // Drugi zaposleni je u istom trenutku otvorio stranu.
      if (!(await this.pageRepo.existsBy(where))) throw error;
    }
    return this.pageRepo.findOneOrFail({ where, relations });
  }

  private async create(
    name: string,
    values: Partial<PartnerPage>,
  ): Promise<PartnerPage> {
    const base = toSlug(name);
    for (let attempt = 1; attempt <= MAX_SLUG_ATTEMPTS; attempt++) {
      const slug = attempt === 1 ? base : `${base}-${attempt}`;
      if (await this.pageRepo.existsBy({ slug })) continue;
      return this.pageRepo.save(this.pageRepo.create({ ...values, slug }));
    }
    throw new ConflictException('Adresa strane je zauzeta. Promenite naziv.');
  }
}
