const ROLE_LABELS: Record<string, string> = {
  individual: "Fizičko lice",
  business: "Firma",
  admin: "Administrator",
};

export const roleLabel = (role: string) => ROLE_LABELS[role] ?? role;
