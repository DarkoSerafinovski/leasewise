"use client";

import React, { createContext, useContext, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { USER_STORAGE_KEY } from "@/lib/api";

export enum UserRole {
  ADMIN = "admin",
  INDIVIDUAL = "individual",
  BUSINESS = "business",
  PARTNER = "partner",
  SALON = "salon",
}

interface User {
  id: string;
  email: string;
  role: `${UserRole}`;
  name: string;
  isActive?: boolean;
}

interface AuthState {
  user: User | null;
  isHydrated: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Left over from the old localStorage token flow; removed on load/logout.
const LEGACY_TOKEN_KEY = "leasewise_token";
/** Najduže trajanje prijave na serveru (`SESSION_MAX_MS`). */
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const roleCookie = (value: string, maxAge: number) => {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `role=${value}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
};

/**
 * The JWT and the refresh token live in httpOnly cookies set by the backend.
 * Here we keep only non-sensitive UI data: the user profile (localStorage) and
 * the `role` cookie that client/proxy.ts uses for route redirects. Real
 * authorization is always enforced by the backend.
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>(() => {
    if (typeof window === "undefined") {
      return { user: null, isHydrated: false };
    }

    localStorage.removeItem(LEGACY_TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);

    if (storedUser) {
      try {
        return { user: JSON.parse(storedUser) as User, isHydrated: true };
      } catch {
        return { user: null, isHydrated: true };
      }
    }

    return { user: null, isHydrated: true };
  });

  const queryClient = useQueryClient();

  // Keš API odgovora pripada jednom korisniku: briše se pri prijavi i odjavi,
  // da sledeći nalog na istom browseru ne vidi tuđe podatke.
  const login = (newUser: User) => {
    queryClient.clear();
    setAuthState({ user: newUser, isHydrated: true });
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
    roleCookie(newUser.role, SESSION_MAX_AGE_SECONDS);
  };

  const logout = () => {
    queryClient.clear();
    setAuthState({ user: null, isHydrated: true });
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    roleCookie("", 0);
  };

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        isAuthenticated: !!authState.user,
        isLoading: !authState.isHydrated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth se mora koristiti unutar AuthProvider-a");
  }
  return context;
};
