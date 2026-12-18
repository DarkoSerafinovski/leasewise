import { BaseEntity } from 'src/common/entities/base.entity';
import { Column, Entity, OneToMany, OneToOne } from 'typeorm';
import { IndividualProfile } from './individual-profile.entity';
import { BusinessProfile } from './business-profile.entity';
import { UserDocument } from 'src/common/entities/user-document.entity';
import { InvestmentProfile } from 'src/common/entities/investment-profile.entity';
import { CreditSnapshot } from 'src/common/entities/credit-snapshot.entity';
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
}

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email!: string;

  @Column({ select: false })
  password_hash!: string;

  @Column({ type: 'enum', enum: AuthMethod, default: AuthMethod.PASSWORD })
  auth_method!: AuthMethod;

  @Column({ type: 'enum', enum: UserRole })
  role!: UserRole;

  @Column({ default: true })
  isActive!: boolean;

  @OneToOne(() => IndividualProfile, (ip) => ip.user)
  individualProfile?: IndividualProfile;

  @OneToOne(() => BusinessProfile, (bp) => bp.user)
  businessProfile?: BusinessProfile;

  @OneToMany(() => UserDocument, (ud) => ud.user)
  documents!: UserDocument[];

  @OneToOne(() => InvestmentProfile, (ip) => ip.user)
  investmentProfile!: InvestmentProfile;

  @OneToMany(() => CreditSnapshot, (cs) => cs.user)
  creditScores!: CreditSnapshot[];

  @OneToMany(() => InvestmentPortfolio, (ip) => ip.user)
  portfolios!: InvestmentPortfolio[];
}
