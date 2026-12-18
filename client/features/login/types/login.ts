import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Neispravan format email adrese"),
  password: z.string().min(1, "Lozinka je obavezna"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
