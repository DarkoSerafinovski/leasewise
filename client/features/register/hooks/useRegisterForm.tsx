import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import axios from "axios";
import { getReturnPath } from "@/lib/return-path";
import { useAuth, UserRole } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import {
  RegisterFormData,
  BusinessProfile,
  GoogleAccount,
  IndividualProfile,
} from "../types/register";

const LOGIN_FIELDS = ["email", "password", "confirmPassword"] as const;
const INDIVIDUAL_FIELDS = ["first_name", "last_name"] as const;
const BUSINESS_FIELDS = ["company_name", "pib", "registration_number"] as const;

const toBoolean = (value: unknown) => String(value) === "true";

const toIndividualProfile = (data: RegisterFormData): IndividualProfile => ({
  first_name: data.first_name,
  last_name: data.last_name,
  employment_status: data.employment_status,
  employment_start_date: data.employment_start_date,
  is_permanently_employed: toBoolean(data.is_permanently_employed),
  monthly_net_income: Number(data.monthly_net_income),
  external_monthly_debt: Number(data.external_monthly_debt),
});

const toBusinessProfile = (data: RegisterFormData): BusinessProfile => ({
  company_name: data.company_name,
  pib: data.pib,
  registration_number: data.registration_number,
  annual_revenue: Number(data.annual_revenue),
  ebitda: Number(data.ebitda),
  is_tax_payer: toBoolean(data.is_tax_payer),
  founded_date: data.founded_date,
  external_monthly_debt: Number(data.external_monthly_debt),
});

async function createAccount(data: RegisterFormData, isGoogle: boolean) {
  const isBusiness = data.role === UserRole.BUSINESS;
  if (isGoogle) {
    return isBusiness
      ? authService.registerWithGoogle("business", toBusinessProfile(data))
      : authService.registerWithGoogle("individual", toIndividualProfile(data));
  }

  const { email, password } = data;
  const account = { email, password_hash: password };
  if (isBusiness) {
    await authService.registerBusiness({
      user: { ...account, role: UserRole.BUSINESS },
      profile: toBusinessProfile(data),
    });
  } else {
    await authService.registerIndividual({
      user: { ...account, role: UserRole.INDIVIDUAL },
      profile: toIndividualProfile(data),
    });
  }
  return authService.login({ email, password });
}

/** `google`: korisnik je već potvrđen, pa nema emaila i lozinke u formi. */
export function useRegisterForm(google?: GoogleAccount) {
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
      first_name: google?.firstName ?? "",
      last_name: google?.lastName ?? "",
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

  // useWatch umesto watch(): kompatibilno sa React Compiler-om.
  const currentRole = useWatch({ control: methods.control, name: "role" });

  const values = useWatch({ control: methods.control });
  const required = [
    ...(currentRole === UserRole.BUSINESS
      ? BUSINESS_FIELDS
      : INDIVIDUAL_FIELDS),
    ...(google ? [] : LOGIN_FIELDS),
  ];
  const progress =
    required.filter((field) => values[field]).length / required.length;

  const onSubmit = methods.handleSubmit(async (data: RegisterFormData) => {
    if (!google && data.password !== data.confirmPassword) {
      setError("Lozinke se ne poklapaju.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { user } = await createAccount(data, Boolean(google));

      login(user);
      router.push(getReturnPath() ?? "/");
    } catch (err) {
      // Ne loguje se ceo AxiosError: `config.data` sadrži lozinku iz forme.

      if (axios.isAxiosError(err)) {
        const serverMessage = err.response?.data?.message;
        if (typeof serverMessage === "string") {
          setError(serverMessage);
        } else if (Array.isArray(serverMessage)) {
          setError(serverMessage.join(", "));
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

  return { methods, currentRole, onSubmit, isLoading, error, progress };
}
