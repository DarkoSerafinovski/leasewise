import { BaseEntity } from 'src/common/entities/base.entity';
import { Column, Entity, Index, OneToMany, OneToOne } from 'typeorm';
import { IndividualProfile } from './individual-profile.entity';
import { BusinessProfile } from './business-profile.entity';
import { UserDocument } from 'src/common/entities/user-document.entity';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';

export enum UserRole {
  ADMIN = 'admin',
  INDIVIDUAL = 'individual',
  BUSINESS = 'business',
}

export enum AuthMethod {
  PASSWORD = 'password',
  MAGIC_LINK = 'magic_link',
  BIOMETRIC = 'biometric',
}

export interface ActiveUserData {
  userId: string;
  email: string;
  role: string;
  /** Prijava (`user_sessions`) iz koje je zahtev poslat. */
  sessionId: string;
}

@Index('IDX_users_role', ['role'])
@Index('IDX_users_google_id', ['google_id'], { unique: true })
@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email!: string;

  /** `null` za nalog otvoren preko Google-a, dok korisnik ne postavi lozinku. */
  @Column({ type: 'varchar', select: false, nullable: true })
  password_hash!: string | null;

  /** Oznaka Google naloga (`sub`), ako je povezan. */
  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  google_id!: string | null;

  @Column({ type: 'enum', enum: AuthMethod, default: AuthMethod.PASSWORD })
  auth_method!: AuthMethod;

  @Column({ type: 'enum', enum: UserRole })
  role!: UserRole;

  @Column({ default: true })
  isActive!: boolean;

  /** Kada je korisnik otvorio link iz emaila; `null` dok ne potvrdi adresu. */
  @Column({ type: 'timestamptz', nullable: true })
  email_confirmed_at!: Date | null;

  /** Sesije napravljene pre ovog trenutka ne važe (JwtStrategy). */
  @Column({ type: 'timestamptz', nullable: true, select: false })
  password_changed_at!: Date | null;

  @OneToOne(() => IndividualProfile, (ip) => ip.user)
  individualProfile?: IndividualProfile;

  @OneToOne(() => BusinessProfile, (bp) => bp.user)
  businessProfile?: BusinessProfile;

  @OneToMany(() => UserDocument, (ud) => ud.user)
  documents!: UserDocument[];

  @OneToOne(() => InvestmentProfile, (ip) => ip.user)
  investmentProfile!: InvestmentProfile;

  @OneToMany(() => InvestmentPortfolio, (ip) => ip.user)
  portfolios!: InvestmentPortfolio[];
}
