import type { User } from 'src/common/entities/user.entity';

type NamedUser = Pick<User, 'id' | 'email' | 'role'> & {
  individualProfile?: { first_name: string; last_name: string };
  businessProfile?: { company_name: string };
};

/** Podaci o prijavljenom korisniku koje klijent prikazuje. */
export const toSessionUser = ({
  id,
  email,
  role,
  individualProfile: person,
  businessProfile: company,
}: NamedUser) => ({
  id,
  email,
  role,
  name: person
    ? `${person.first_name} ${person.last_name}`
    : company?.company_name || 'Korisnik',
});
