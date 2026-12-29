import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { UserProfileResponse } from "@/features/profile/types/profile";
import type { GoogleAccount } from "@/features/register/types/register";
import type { UserPayload } from "@/services/authService";

/** Podaci sa Google-a za nov nalog, dok korisnik ne popuni ostatak. */
export function useGoogleSignup() {
  return useQuery({
    queryKey: queryKeys.googleSignup,
    queryFn: async () =>
      (await api.get<GoogleAccount>("/auth/google/signup")).data,
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
  });
}

/** Sesiju je već napravio server; ovde se samo čita čija je. */
export async function fetchSignedInUser(): Promise<UserPayload> {
  const { data } = await api.get<UserProfileResponse>("/users/me");
  const { individualProfile: person, businessProfile: company } = data;
  return {
    id: data.id,
    email: data.email,
    role: data.role,
    name: person
      ? `${person.first_name} ${person.last_name}`
      : (company?.company_name ?? "Korisnik"),
  };
}
