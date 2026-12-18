import { api } from "@/lib/api";
import { LoginFormData } from "@/features/login/types/login";
import {
  BusinessRegisterPayload,
  IndividualRegisterPayload,
} from "@/features/register/types/register";

export interface UserPayload {
  id: string;
  email: string;
  role: "individual" | "business" | "admin";
  name: string;
  isActive?: boolean;
}

export interface AuthResponse {
  access_token: string;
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
    console.log(payload);
    const response = await api.post<AuthResponse>(
      "/users/register/individual",
      payload,
    );
    return response.data;
  },

  async registerBusiness(
    payload: BusinessRegisterPayload,
  ): Promise<AuthResponse> {
    console.log(payload);
    const response = await api.post<AuthResponse>(
      "/users/register/business",
      payload,
    );
    return response.data;
  },

  async logoutOnServer(): Promise<void> {
    await api.post("/auth/logout");
  },
};
