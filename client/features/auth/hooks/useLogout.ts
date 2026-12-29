import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { authService } from "@/services/authService";

export function useLogout() {
  const { logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authService.logoutOnServer();
    } catch (error) {
      // Still clear local state; the cookie expires on its own.
      console.error("Greška prilikom odjave na serveru:", error);
    }

    try {
      logout();

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Greška prilikom odjavljivanja:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return { handleLogout, isLoggingOut };
}
