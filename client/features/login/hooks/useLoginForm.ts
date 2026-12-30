import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import axios from "axios";
import { LoginFormData } from "../types/login";
import { getReturnPath } from "@/lib/return-path";
import { getHomePath } from "@/lib/roles";

export function useLoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login } = useAuth();
  const router = useRouter();

  const methods = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [email, password] = useWatch({
    control: methods.control,
    name: ["email", "password"],
  });

  const onSubmit = methods.handleSubmit(async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login(data);

      login(response.user);

      router.push(
        response.user.role === "admin"
          ? "/admin"
          : (getReturnPath() ?? getHomePath(response.user.role)),
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const serverMessage = err.response?.data?.message;

        if (typeof serverMessage === "string") {
          setError(serverMessage);
        } else if (Array.isArray(serverMessage)) {
          setError(serverMessage[0]);
        } else {
          setError("Neispravni kredencijali. Molimo pokušajte ponovo.");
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

  return {
    register: methods.register,
    onSubmit,
    isLoading,
    error,
    progress: (Number(Boolean(email)) + Number(Boolean(password))) / 2,
  };
}
