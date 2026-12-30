import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AccountTokenPurpose } from 'src/common/entities/account-token.entity';
import { Provider } from 'src/common/entities/provider.entity';
import { User, UserRole } from 'src/common/entities/user.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { describeError } from 'src/common/logging/describe-error';
import { AccountLinksService } from 'src/modules/account-links/account-links.service';
import { PartnerPagesService } from 'src/modules/partner-pages/partner-pages.service';
import { In, Repository } from 'typeorm';
import { CreatePartnerDto } from './create-partner.dto';

const PARTNER_ROLES = [UserRole.PARTNER, UserRole.SALON];

const EMAIL_TAKEN = 'Nalog sa ovom email adresom već postoji.';

/** Partnerske naloge otvara samo administrator, bez lozinke. */
@Injectable()
export class ManagePartnersHandler {
  private readonly logger = new Logger(ManagePartnersHandler.name);

  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Provider)
    private readonly providerRepo: Repository<Provider>,
    private readonly accountLinks: AccountLinksService,
    private readonly pages: PartnerPagesService,
  ) {}

  async findAll() {
    const partners = await this.userRepo
      .createQueryBuilder('user')
      .addSelect(['user.password_hash', 'user.google_id'])
      .leftJoinAndSelect('user.provider', 'provider')
      .leftJoinAndSelect('user.salonPage', 'salonPage')
      .where('user.role IN (:...roles)', { roles: PARTNER_ROLES })
      .orderBy('provider.name', 'ASC')
      .addOrderBy('user.email', 'ASC')
      .getMany();
    return partners.map((user) => ({
      id: user.id,
      email: user.email,
      isActive: user.isActive,
      createdAt: user.created_at,
      provider: user.provider && {
        id: user.provider.id,
        name: user.provider.name,
      },
      salonName: user.salonPage?.salon_name ?? null,
      /** Da li partner već može da se prijavi. */
      isReady: Boolean(user.password_hash || user.google_id),
    }));
  }

  async create(dto: CreatePartnerDto) {
    const email = dto.email.trim().toLowerCase();
    if (
      !dto.salon_name &&
      !(await this.providerRepo.existsBy({ id: dto.provider_id }))
    ) {
      throw new NotFoundException('Kuća nije pronađena.');
    }
    const isTaken = await this.userRepo
      .createQueryBuilder('user')
      .where('LOWER(user.email) = :email', { email })
      .getExists();
    if (isTaken) throw new DomainConflictException(EMAIL_TAKEN);

    const user = this.userRepo.create({
      email,
      ...(dto.salon_name
        ? {
            role: UserRole.SALON,
            salon_page_id: (await this.pages.findOrCreateSalon(dto.salon_name))
              .id,
          }
        : { role: UserRole.PARTNER, provider_id: dto.provider_id }),
      password_hash: null,
    });
    try {
      await this.userRepo.save(user);
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new DomainConflictException(EMAIL_TAKEN);
      }
      throw error;
    }

    // Nalog ostaje i kada email ne ode; pozivnica može da se pošalje ponovo.
    let inviteSent = true;
    try {
      await this.accountLinks.send(AccountTokenPurpose.PARTNER_INVITE, user);
    } catch (error) {
      inviteSent = false;
      this.logger.error(`Pozivnica nije poslata: ${describeError(error)}`);
    }
    return { id: user.id, inviteSent };
  }

  async resendInvite(id: string) {
    const user = await this.userRepo.findOneBy({
      id,
      role: In(PARTNER_ROLES),
    });
    if (!user) throw new NotFoundException('Partner nije pronađen.');
    if (!user.isActive) {
      throw new BusinessValidationException(
        'Nalog je isključen. Prvo ga uključite.',
      );
    }
    const isSent = await this.accountLinks.send(
      AccountTokenPurpose.PARTNER_INVITE,
      user,
    );
    if (!isSent) {
      throw new BusinessValidationException(
        'Pozivnica je upravo poslata. Sačekajte minut.',
      );
    }
    return { message: `Pozivnica je poslata na ${user.email}.` };
  }
}
