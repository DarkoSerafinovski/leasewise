import React from "react";
import { UserCard } from "./UserCard";
import { User, UsersResponseMeta } from "../types/Users";
import { Pagination } from "@/components/ui/Pagination";

interface UsersListProps {
  users: User[];
  isLoading: boolean;
  meta: UsersResponseMeta;
  onSelectUser: (id: string) => void;
  onPageChange: (newPage: number) => void;
}

export const UsersList: React.FC<UsersListProps> = ({
  users,
  isLoading,
  meta,
  onSelectUser,
  onPageChange,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-slate-100 rounded-xl border border-slate-200 p-5 h-28 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-600 shadow-2xs">
        Nema korisnika koji odgovaraju izabranim kriterijumima.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mreža kartica */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => (
          <UserCard key={user.id} user={user} onSelect={onSelectUser} />
        ))}
      </div>

      {/* Univerzalna paginacija na dnu */}
      <Pagination
        currentPage={meta.page}
        totalPages={meta.lastPage}
        onPageChange={onPageChange}
      />
    </div>
  );
};
