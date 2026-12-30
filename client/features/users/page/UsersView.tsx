"use client";

import { useState } from "react";
import {
  Building2,
  Landmark,
  Store,
  User,
  type LucideIcon,
} from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import {
  AdminPage,
  EmptyBlock,
  FilterPanel,
  LoadingBlock,
  Row,
  RowIcon,
  Rows,
  TextButton,
} from "@/features/admin/components/admin-ui";
import { roleLabel } from "@/features/admin/role-label";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import { UserDetailsModal } from "../components/UserDetailsModal";
import { DEFAULT_FILTERS, UserFilters } from "../components/UserFilters";
import { useUserList } from "../hooks/useUsers";
import type { User as UserAccount } from "../types/Users";
import { userName } from "../user-name";

const ROLE_ICONS: Record<string, LucideIcon> = {
  individual: User,
  business: Building2,
  partner: Landmark,
  salon: Store,
};

function UserRow({ user, onOpen }: { user: UserAccount; onOpen: () => void }) {
  const name = userName(user);
  return (
    <Row
      title={name}
      leading={<RowIcon icon={ROLE_ICONS[user.role] ?? User} />}
      details={
        <>
          {roleLabel(user.role)}
          {name !== user.email && `, ${user.email}`}
        </>
      }
      aside={
        <p className="text-subtle sm:text-right">
          Od {formatDate(user.created_at)}
          {!user.isActive && (
            <strong className="block text-danger">Isključen</strong>
          )}
        </p>
      }
      actions={
        <TextButton onClick={onOpen} label={`Otvorite: ${name}`}>
          Otvorite
        </TextButton>
      }
    />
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
      <FilterPanel>
        <UserFilters filters={filters} onChange={setFilters} />
      </FilterPanel>

      {isPending && <LoadingBlock />}
      {data && (
        <div>
          <p className="pb-3 text-xl font-extrabold" aria-live="polite">
            Pronađeno: {data.meta.total}
          </p>
          {data.data.length === 0 ? (
            <EmptyBlock>Nijedan korisnik ne odgovara filterima.</EmptyBlock>
          ) : (
            <Rows>
              {data.data.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  onOpen={() => setOpenId(user.id)}
                />
              ))}
            </Rows>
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
