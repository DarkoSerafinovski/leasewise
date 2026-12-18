import { useState } from "react";
import { AxiosError } from "axios";
import { api } from "@/lib/api";
import { UserProfile, UsersResponse } from "../types/Users";

export function useUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [lastPage, setLastPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async (page = 1, perPage = 10) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<UsersResponse>(`/users`, {
        params: { page, per_page: perPage, sortOrder: "ASC" },
      });

      setUsers(response.data.data);
      setTotalUsers(response.data.meta.total);
      setLastPage(response.data.meta.lastPage);
      return response.data;
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        setError(
          err.response?.data?.message ||
            "Greška prilikom učitavanja korisnika.",
        );
      } else {
        setError("Došlo je do neočekivane greške.");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    users,
    totalUsers,
    lastPage,
    loading,
    error,
    fetchUsers,
  };
}
