import { useEffect, useState } from "react";
import {
  User,
  UserDetail,
  UsersFilterParams,
  UsersResponse,
  UsersResponseMeta,
} from "../types/Users";
import { api } from "@/lib/api";

export function useUsers(initialFilters?: UsersFilterParams) {
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<UsersResponseMeta>({
    total: 0,
    page: 1,
    lastPage: 1,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<UsersFilterParams>({
    page: 1,
    per_page: 9,
    sortBy: "created_at",
    sortOrder: "DESC",
    ...initialFilters,
  });

  const fetchUsers = async (
    customFilters?: UsersFilterParams,
  ): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const activeFilters = customFilters || filters;
      const response = await api.get<UsersResponse>("/users", {
        params: activeFilters,
      });

      setUsers(response.data.data);
      setMeta(response.data.meta);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Greška prilikom učitavanja korisnika.");
      } else {
        setError("Došlo je do neočekivane greške.");
      }
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = <K extends keyof UsersFilterParams>(
    key: K,
    value: UsersFilterParams[K],
  ): void => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key !== "page" ? 1 : (value as number),
    }));
  };

  const resetFilters = (): void => {
    setFilters({
      page: 1,
      sortBy: "created_at",
      sortOrder: "DESC",
      email: undefined,
      role: undefined,
      isActive: undefined,
      first_name: undefined,
      last_name: undefined,
      employment_status: undefined,
      is_permanently_employed: undefined,
      min_monthly_income: undefined,
      max_monthly_income: undefined,
      company_name: undefined,
      is_tax_payer: undefined,
      min_annual_revenue: undefined,
      max_annual_revenue: undefined,
      min_ebitda: undefined,
    });
  };

  const getUserById = async (id: string): Promise<UserDetail> => {
    try {
      const response = await api.get<UserDetail>(`/users/id/${id}`);
      return response.data;
    } catch (error) {
      console.error(
        `Greška prilikom učitavanja detalja korisnika sa id-em ${id}:`,
        error,
      );
      throw error;
    }
  };

  const toggleUserStatus = async (id: string): Promise<UserDetail> => {
    try {
      const response = await api.patch<UserDetail>(
        `/users/${id}/toggle-status`,
      );
      return response.data;
    } catch (error) {
      console.error(
        `Greška prilikom promene statusa korisnika sa id-em ${id}:`,
        error,
      );
      throw error;
    }
  };

  return {
    users,
    meta,
    loading,
    error,
    filters,
    updateFilter,
    resetFilters,
    fetchUsers,
    getUserById,
    toggleUserStatus,
  };
}
