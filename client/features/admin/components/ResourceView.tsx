"use client";

import { useState, type ReactNode } from "react";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { getApiErrorMessage } from "@/lib/api-error";
import { AdminPage, EmptyBlock, LoadingBlock, TextButton } from "./admin-ui";

const PAGE_SIZE = 20;

type Id = string | number;

interface ResourceViewProps<T extends { id: Id }, Dto> {
  title: string;
  lead?: string;
  addLabel: string;
  /** Naslov prozora za izmenu, npr. „Izmena stope“. */
  editTitle: string;
  emptyText: string;
  resource: {
    query: UseQueryResult<T[]>;
    save: UseMutationResult<void, Error, { id?: Id; dto: Dto }>;
    remove: UseMutationResult<void, Error, Id>;
  };
  getName: (item: T) => string;
  /** Podaci ispod naziva. */
  renderDetails?: (item: T) => ReactNode;
  renderLeading?: (item: T) => ReactNode;
  /** Polja forme; vrednosti se čitaju iz `FormData`, pa svako polje ima `name`. */
  renderFields: (item: T | null) => ReactNode;
  toDto: (form: FormData) => Dto;
  /** Izbor između dva spiska na istoj strani. */
  tabs?: ReactNode;
}

/** Administratorski spisak: lista, dodavanje i izmena u prozoru, brisanje. */
export function ResourceView<T extends { id: Id }, Dto>({
  title,
  lead,
  addLabel,
  editTitle,
  emptyText,
  resource: { query, save, remove },
  getName,
  renderDetails,
  renderLeading,
  renderFields,
  toDto,
  tabs,
}: ResourceViewProps<T, Dto>) {
  const [form, setForm] = useState<{ item: T | null } | null>(null);
  const [toDelete, setToDelete] = useState<T | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const items = query.data ?? [];
  const term = search.trim().toLowerCase();
  const visible = items.filter((item) =>
    getName(item).toLowerCase().includes(term),
  );
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  // Posle brisanja poslednjeg reda na strani prelazi se na prethodnu.
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;

  const openForm = (item: T | null) => {
    save.reset();
    setForm({ item });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const dto = toDto(new FormData(event.currentTarget));
    save.mutate(
      { id: form?.item?.id, dto },
      { onSuccess: () => setForm(null) },
    );
  };

  return (
    <AdminPage
      title={title}
      lead={lead}
      action={<Button onClick={() => openForm(null)}>{addLabel}</Button>}
      error={
        query.error &&
        getApiErrorMessage(query.error, "Podatke nije moguće učitati.")
      }
    >
      {tabs}
      {query.isPending && <LoadingBlock />}
      {query.data && items.length === 0 && <EmptyBlock>{emptyText}</EmptyBlock>}

      {items.length > 0 && (
        <div>
          {items.length > PAGE_SIZE && (
            <div className="mb-6 max-w-sm">
              <Input
                label="Pretraga"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </div>
          )}
          {visible.length === 0 && (
            <EmptyBlock>Nema rezultata za ovu pretragu.</EmptyBlock>
          )}
          {visible.length > 0 && (
            <ul className="border-t-2 border-foreground">
              {visible.slice(start, start + PAGE_SIZE).map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-b border-border py-3"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {renderLeading?.(item)}
                    <div className="min-w-0">
                      <h2 className="text-lg leading-snug font-bold [overflow-wrap:anywhere]">
                        {getName(item)}
                      </h2>
                      {renderDetails && (
                        <div className="text-subtle">{renderDetails(item)}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-6">
                    <TextButton
                      onClick={() => openForm(item)}
                      label={`Izmenite: ${getName(item)}`}
                    >
                      Izmenite
                    </TextButton>
                    <TextButton
                      onClick={() => {
                        remove.reset();
                        setToDelete(item);
                      }}
                      label={`Obrišite: ${getName(item)}`}
                    >
                      Obrišite
                    </TextButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      {form && (
        <Modal
          title={form.item ? editTitle : addLabel}
          onClose={() => setForm(null)}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {renderFields(form.item)}
            {save.error && (
              <p role="alert" className="font-semibold text-danger">
                {getApiErrorMessage(save.error, "Podaci nisu sačuvani.")}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-1">
              <Button type="submit" isLoading={save.isPending}>
                Sačuvajte
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setForm(null)}
                disabled={save.isPending}
              >
                Odustanite
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmModal
        isOpen={!!toDelete}
        title="Brisanje"
        message={
          toDelete
            ? `„${getName(toDelete)}“ će biti trajno obrisano. Ovo ne može da se opozove.`
            : ""
        }
        error={
          remove.error &&
          getApiErrorMessage(
            remove.error,
            "Brisanje nije uspelo. Možda se stavka još koristi.",
          )
        }
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })
        }
        isLoading={remove.isPending}
      />
    </AdminPage>
  );
}
