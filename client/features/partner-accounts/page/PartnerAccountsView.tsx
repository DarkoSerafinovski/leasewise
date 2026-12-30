"use client";

import { useState } from "react";
import { Landmark, Store } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import {
  AdminPage,
  EmptyBlock,
  LoadingBlock,
  Row,
  RowIcon,
  Rows,
  Segmented,
  TextButton,
} from "@/features/admin/components/admin-ui";
import { loadList } from "@/features/admin/hooks/useAdminResource";
import type { Provider } from "@/features/providers/hooks/useProviders";
import { useToggleUserStatus } from "@/features/users/hooks/useUsers";
import { getApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";
import {
  useCreatePartner,
  usePartnerAccounts,
  useResendInvite,
  type PartnerAccount,
} from "../hooks/usePartnerAccounts";

const KINDS = { house: "Banka ili lizing kuća", salon: "Auto-salon" };
type Kind = keyof typeof KINDS;

function PartnerRow({ partner }: { partner: PartnerAccount }) {
  const toggle = useToggleUserStatus();
  const invite = useResendInvite();
  const error = toggle.error ?? invite.error;
  return (
    <Row
      title={partner.email}
      leading={<RowIcon icon={partner.salonName ? Store : Landmark} />}
      details={
        partner.salonName
          ? `Auto-salon ${partner.salonName}`
          : partner.provider?.name
      }
      aside={
        !partner.isActive ? (
          <strong className="text-danger">Isključen</strong>
        ) : (
          !partner.isReady && (
            <span className="text-subtle">Još nije postavio lozinku</span>
          )
        )
      }
      actions={
        <>
          {!partner.isReady && partner.isActive && (
            <TextButton
              onClick={() => invite.mutate(partner.id)}
              label={`Pošaljite pozivnicu ponovo: ${partner.email}`}
            >
              {invite.isPending ? "Slanje..." : "Pošaljite pozivnicu ponovo"}
            </TextButton>
          )}
          <TextButton
            onClick={() => toggle.mutate(partner.id)}
            label={`${partner.isActive ? "Isključite" : "Uključite"}: ${partner.email}`}
          >
            {partner.isActive ? "Isključite" : "Uključite"}
          </TextButton>
        </>
      }
    >
      {error && (
        <p role="alert" className="mt-2 font-semibold text-danger">
          {getApiErrorMessage(error, "Izmena nije uspela.")}
        </p>
      )}
      {invite.data && (
        <p role="status" className="mt-2 font-semibold">
          {invite.data}
        </p>
      )}
    </Row>
  );
}

function NewPartnerForm({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (message: string) => void;
}) {
  const [kind, setKind] = useState<Kind>("house");
  const create = useCreatePartner();
  const { data: providers = [] } = useQuery({
    queryKey: queryKeys.admin.resource("providers"),
    queryFn: loadList<Provider>("/providers"),
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    create.mutate(
      kind === "salon"
        ? { email, salon_name: String(form.get("salon_name")).trim() }
        : { email, provider_id: String(form.get("provider_id")) },
      {
        onSuccess: ({ inviteSent }) => {
          onCreated(
            inviteSent
              ? `Pozivnica je poslata na ${email}. Važi tri dana.`
              : "Nalog je otvoren, ali pozivnica nije poslata. Pošaljite je ponovo sa spiska.",
          );
          onClose();
        },
      },
    );
  };

  return (
    <Modal title="Nov partner" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Segmented<Kind>
          legend="Ko je partner"
          name="partner-kind"
          options={KINDS}
          value={kind}
          onChange={setKind}
        />
        {kind === "salon" ? (
          <Input
            label="Naziv salona"
            name="salon_name"
            minLength={2}
            maxLength={100}
            required
            hint="Za još jednog zaposlenog u istom salonu upišite isti naziv."
          />
        ) : (
          <Select
            label="Kuća"
            name="provider_id"
            required
            defaultValue=""
            options={[
              { value: "", label: "Izaberite", disabled: true },
              ...providers.map(({ id, name }) => ({ value: id, label: name })),
            ]}
          />
        )}
        <Input
          label="Email zaposlenog"
          name="email"
          type="email"
          required
          hint="Na ovu adresu stiže link za postavljanje lozinke."
        />
        {create.error && (
          <p role="alert" className="font-semibold text-danger">
            {getApiErrorMessage(create.error, "Nalog nije otvoren.")}
          </p>
        )}
        <div className="flex flex-wrap gap-3 pt-1">
          <Button type="submit" isLoading={create.isPending}>
            Pošaljite pozivnicu
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Odustanite
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** Nalozi zaposlenih u bankama, lizing kućama i auto-salonima. */
export default function PartnerAccountsView() {
  const { data: partners, error, isPending } = usePartnerAccounts();
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <AdminPage
      title="Partneri"
      lead="Zaposleni u kućama uređuju ponude i stranu kuće, a zaposleni u salonima stranu salona."
      error={
        error && getApiErrorMessage(error, "Partnere nije moguće učitati.")
      }
      action={<Button onClick={() => setIsAdding(true)}>Nov partner</Button>}
    >
      {message && (
        <p role="status" className="bg-accent p-5 text-lg font-semibold">
          {message}
        </p>
      )}
      {isPending && <LoadingBlock />}
      {partners?.length === 0 && (
        <EmptyBlock>Još nema partnerskih naloga.</EmptyBlock>
      )}
      {partners && partners.length > 0 && (
        <Rows>
          {partners.map((partner) => (
            <PartnerRow key={partner.id} partner={partner} />
          ))}
        </Rows>
      )}
      {isAdding && (
        <NewPartnerForm
          onClose={() => setIsAdding(false)}
          onCreated={setMessage}
        />
      )}
    </AdminPage>
  );
}
