import { api } from "@/lib/api";
import { LoginFormData } from "@/features/login/types/login";
import {
  BusinessProfile,
  BusinessRegisterPayload,
  IndividualProfile,
  IndividualRegisterPayload,
} from "@/features/register/types/register";

export interface UserPayload {
  id: string;
  email: string;
  role: "individual" | "business" | "admin" | "partner" | "salon";
  name: string;
  isActive?: boolean;
}

export interface AuthResponse {
  user: UserPayload;
}

export const authService = {
  async login(credentials: LoginFormData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/login", credentials);
    return response.data;
  },

  async registerIndividual(
    payload: IndividualRegisterPayload,
  ): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      "/users/register/individual",
      payload,
    );
    return response.data;
  },

  async registerBusiness(
    payload: BusinessRegisterPayload,
  ): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      "/users/register/business",
      payload,
    );
    return response.data;
  },

  /** Nov nalog za korisnika kog je Google potvrdio; odmah je i prijavljen. */
  async registerWithGoogle(
    kind: "individual" | "business",
    profile: IndividualProfile | BusinessProfile,
  ): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      `/auth/google/signup/${kind}`,
      profile,
    );
    return response.data;
  },

  /** Clears the httpOnly session cookie on the backend. */
  async logoutOnServer(): Promise<void> {
    await api.post("/auth/logout");
  },
};
