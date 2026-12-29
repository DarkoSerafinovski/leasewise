import type { User } from "./types/Users";

/** Naziv firme ili ime i prezime; bez profila (administrator) email. */
export function userName(user: User): string {
  const person = user.individualProfile;
  const name = person
    ? `${person.first_name ?? ""} ${person.last_name ?? ""}`.trim()
    : user.businessProfile?.company_name?.trim();
  return name || user.email;
}
