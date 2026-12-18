"use client";

import React, { useEffect, useState } from "react";
import { useUsers } from "../hooks/useUsers";
import { UserFilterBar } from "../components/UserFilterBar";
import { UsersList } from "../components/UsersList";
import { UserDetailsModal } from "../components/UserDetailsModal";
export default function UsersView() {
  const {
    users,
    loading: isLoading,
    fetchUsers,
    meta,
    updateFilter,
    filters,
    resetFilters,
  } = useUsers();

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Korisnici</h1>
            <p className="text-sm text-slate-600 mt-1">
              Upravljanje individualnim i biznis korisnicima sistema.
            </p>
          </div>
        </div>

        <UserFilterBar
          filters={filters}
          onFilterChange={(key, value) => {
            updateFilter(key, value);

            const nextFilters = {
              ...filters,
              [key]: value,
              page: key !== "page" ? 1 : filters.page,
            };
            fetchUsers(nextFilters);
          }}
          onReset={() => {
            resetFilters();
            fetchUsers({
              page: 1,
              sortBy: "created_at",
              sortOrder: "DESC",
            });
          }}
        />

        <UsersList
          users={users}
          isLoading={isLoading}
          onSelectUser={(id) => {
            setSelectedUserId(id);
            setIsModalOpen(true);
          }}
          meta={meta}
          onPageChange={(newPage) => {
            updateFilter("page", newPage);
            fetchUsers({ ...filters, page: newPage });
          }}
        />

        <UserDetailsModal
          userId={selectedUserId}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedUserId(null);
          }}
        />
      </div>
    </div>
  );
}
