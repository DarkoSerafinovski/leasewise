"use client";

import { useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import {
  AdminPage,
  EmptyBlock,
  LoadingBlock,
  TextButton,
} from "@/features/admin/components/admin-ui";
import { roleLabel } from "@/features/admin/role-label";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import { UserDetailsModal } from "../components/UserDetailsModal";
import { DEFAULT_FILTERS, UserFilters } from "../components/UserFilters";
import { useUserList } from "../hooks/useUsers";
import type { User } from "../types/Users";
import { userName } from "../user-name";

function UserRow({ user, onOpen }: { user: User; onOpen: () => void }) {
  const name = userName(user);
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-b border-border py-3">
      <div className="min-w-0">
        <h2 className="text-lg leading-snug font-bold [overflow-wrap:anywhere]">
          {name}
        </h2>
        <p className="text-subtle [overflow-wrap:anywhere]">
          {roleLabel(user.role)}
          {name !== user.email && `, ${user.email}`}, od{" "}
          {formatDate(user.created_at)}
          {!user.isActive && (
            <strong className="text-danger"> Isključen</strong>
          )}
        </p>
      </div>
      <TextButton onClick={onOpen} label={`Otvorite: ${name}`}>
        Otvorite
      </TextButton>
    </li>
  );
}

export default function UsersView() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, error, isPending } = useUserList(filters);

  return (
    <AdminPage
      title="Korisnici"
      error={
        error && getApiErrorMessage(error, "Korisnike nije moguće učitati.")
      }
    >
      <UserFilters filters={filters} onChange={setFilters} />

      {isPending && <LoadingBlock />}
      {data && (
        <div>
          <p className="pb-3 text-xl font-extrabold" aria-live="polite">
            Pronađeno: {data.meta.total}
          </p>
          {data.data.length === 0 ? (
            <EmptyBlock>Nijedan korisnik ne odgovara filterima.</EmptyBlock>
          ) : (
            <ul className="border-t-2 border-foreground">
              {data.data.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  onOpen={() => setOpenId(user.id)}
                />
              ))}
            </ul>
          )}
          <Pagination
            currentPage={data.meta.page}
            totalPages={data.meta.lastPage}
            onPageChange={(page) => setFilters({ ...filters, page })}
          />
        </div>
      )}

      {openId && (
        <UserDetailsModal userId={openId} onClose={() => setOpenId(null)} />
      )}
    </AdminPage>
  );
}
