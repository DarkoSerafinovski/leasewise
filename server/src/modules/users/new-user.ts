import * as bcrypt from 'bcrypt';
import type { User, UserRole } from 'src/common/entities/user.entity';
import type { CreateUserDto } from './dto/create-user.dto';

/** Nalog otvoren preko Google-a: nema lozinku. Nikad ne stiže od klijenta. */
export class NewGoogleUser {
  constructor(
    readonly email: string,
    readonly role: UserRole,
    readonly google_id: string,
    readonly email_confirmed_at: Date | null,
  ) {}
}

/** Podaci za red u tabeli `users`; lozinka se čuva samo kao heš. */
export async function toUserRow(
  data: CreateUserDto | NewGoogleUser,
): Promise<Partial<User>> {
  if (data instanceof NewGoogleUser) return { ...data, password_hash: null };
  return {
    ...data,
    password_hash: await bcrypt.hash(
      data.password_hash,
      await bcrypt.genSalt(),
    ),
  };
}
