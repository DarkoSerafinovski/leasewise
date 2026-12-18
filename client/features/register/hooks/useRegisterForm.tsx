import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuth, UserRole } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import {
  RegisterFormData,
  IndividualRegisterPayload,
  BusinessRegisterPayload,
} from "../types/register";

export function useRegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login } = useAuth();
  const router = useRouter();

  const methods = useForm<RegisterFormData>({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      role: UserRole.INDIVIDUAL,
      first_name: "",
      last_name: "",
      jmbg: "",
      employment_status: "employed",
      employment_start_date: "",
      is_permanently_employed: true,
      monthly_net_income: 0,
      company_name: "",
      pib: "",
      registration_number: "",
      annual_revenue: 0,
      ebitda: 0,
      is_tax_payer: true,
      founded_date: "",
    },
  });

  const currentRole = methods.watch("role");

  const onSubmit = methods.handleSubmit(async (data: RegisterFormData) => {
    if (data.password !== data.confirmPassword) {
      setError("Lozinke se ne poklapaju.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let response;

      if (data.role === UserRole.INDIVIDUAL) {
        const payload: IndividualRegisterPayload = {
          user: {
            email: data.email,
            password_hash: data.password,
            role: UserRole.INDIVIDUAL,
          },
          profile: {
            first_name: data.first_name,
            last_name: data.last_name,
            jmbg: data.jmbg,
            employment_status: data.employment_status,
            employment_start_date: data.employment_start_date,
            is_permanently_employed:
              Object.prototype.toString.call(data.is_permanently_employed) ===
              "[object Boolean]"
                ? data.is_permanently_employed
                : String(data.is_permanently_employed) === "true",
            monthly_net_income: Number(data.monthly_net_income),
            external_monthly_debt: Number(data.external_monthly_debt),
          },
        };
        response = await authService.registerIndividual(payload);
      } else {
        const payload: BusinessRegisterPayload = {
          user: {
            email: data.email,
            password_hash: data.password,
            role: UserRole.BUSINESS,
          },
          profile: {
            company_name: data.company_name,
            pib: data.pib,
            registration_number: data.registration_number,
            annual_revenue: Number(data.annual_revenue),
            ebitda: Number(data.ebitda),
            is_tax_payer:
              Object.prototype.toString.call(data.is_tax_payer) ===
              "[object Boolean]"
                ? data.is_tax_payer
                : String(data.is_tax_payer) === "true",
            founded_date: data.founded_date,
            external_monthly_debt: Number(data.external_monthly_debt),
          },
        };
        await authService.registerBusiness(payload);
      }

      const loginResponse = await authService.login({
        email: data.email,
        password: data.password,
      });

      login(loginResponse.access_token, loginResponse.user);
      router.push("/");
    } catch (err) {
      console.error(err);

      if (axios.isAxiosError(err)) {
        const serverMessage = err.response?.data?.message;
        if (typeof serverMessage === "string") {
          setError(serverMessage);
        } else if (Array.isArray(serverMessage)) {
          setError(serverMessage[1]);
        } else {
          setError("Registracija nije uspela.");
        }
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Došlo je do neočekivane greške.");
      }
    } finally {
      setIsLoading(false);
    }
  });

  return { methods, currentRole, onSubmit, isLoading, error };
}
