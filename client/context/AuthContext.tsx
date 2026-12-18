"use client";

import React, { createContext, useContext, useState } from "react";

export enum UserRole {
  ADMIN = "admin",
  INDIVIDUAL = "individual",
  BUSINESS = "business",
}

interface User {
  id: string;
  email: string;
  role: "individual" | "business" | "admin";
  name: string;
  isActive?: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isHydrated: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>(() => {
    if (typeof window === "undefined") {
      return { token: null, user: null, isHydrated: false };
    }

    const storedToken = localStorage.getItem("leasewise_token");
    const storedUser = localStorage.getItem("leasewise_user");

    if (storedToken && storedUser) {
      try {
        return {
          token: storedToken,
          user: JSON.parse(storedUser) as User,
          isHydrated: true,
        };
      } catch {
        return { token: null, user: null, isHydrated: true };
      }
    }

    return { token: null, user: null, isHydrated: true };
  });

  const login = (newToken: string, newUser: User) => {
    setAuthState({
      token: newToken,
      user: newUser,
      isHydrated: true,
    });
    localStorage.setItem("leasewise_token", newToken);
    localStorage.setItem("leasewise_user", JSON.stringify(newUser));

    const maxAge = 60 * 60 * 24;

    document.cookie = `token=${newToken}; path=/; max-age=${maxAge}; SameSite=Strict; Secure;`;

    document.cookie = `role=${newUser.role}; path=/; max-age=${maxAge}; SameSite=Strict; Secure;`;
  };

  const logout = () => {
    setAuthState({
      token: null,
      user: null,
      isHydrated: true,
    });
    localStorage.removeItem("leasewise_token");
    localStorage.removeItem("leasewise_user");
    document.cookie = "token=; path=/; max-age=0; SameSite=Strict; Secure;";
    document.cookie = "role=; path=/; max-age=0; SameSite=Strict; Secure;";
  };

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        isAuthenticated: !!authState.token,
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
