"use client";

import Image from "next/image";
import { Input } from "@/components/ui/Input";
import { ResourceView } from "@/features/admin/components/ResourceView";
import {
  loadList,
  useAdminResource,
} from "@/features/admin/hooks/useAdminResource";
import { queryKeys } from "@/lib/query-keys";
import type { Provider, ProviderPayload } from "../hooks/useProviders";

const text = (form: FormData, name: string) =>
  String(form.get(name) ?? "").trim();

function ProviderLogo({ provider }: { provider: Provider }) {
  if (!provider.logo_url) {
    return (
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center bg-accent-strong font-bold"
      >
        {provider.name.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    <Image
      src={provider.logo_url}
      alt=""
      width={48}
      height={48}
      className="h-12 w-12 shrink-0 bg-white object-contain p-1"
      unoptimized
    />
  );
}

export default function ProvidersView() {
  const resource = useAdminResource<Provider, ProviderPayload>({
    name: "providers",
    load: loadList("/providers"),
    createUrl: "/providers",
    alsoInvalidate: [queryKeys.financialProducts.all],
  });

  return (
    <ResourceView
      title="Provajderi"
      lead="Banke i lizing kuće čije ponude korisnici vide."
      addLabel="Nov provajder"
      editTitle="Izmena provajdera"
      emptyText="Još nema provajdera."
      resource={resource}
      getName={(item) => item.name}
      renderLeading={(item) => <ProviderLogo provider={item} />}
      renderDetails={(item) =>
        item.website && (
          <a
            href={item.website}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 [overflow-wrap:anywhere]"
          >
            {item.website}
          </a>
        )
      }
      renderFields={(item) => (
        <>
          <Input
            label="Naziv"
            name="name"
            defaultValue={item?.name}
            minLength={2}
            maxLength={100}
            required
            placeholder="OTP Leasing"
          />
          <Input
            label="Sajt (nije obavezno)"
            name="website"
            type="url"
            defaultValue={item?.website ?? ""}
            placeholder="https://www.banka.rs"
          />
          <Input
            label="Adresa logotipa (nije obavezno)"
            name="logo_url"
            type="url"
            defaultValue={item?.logo_url ?? ""}
            placeholder="https://www.banka.rs/logo.png"
          />
        </>
      )}
      toDto={(form) => ({
        name: text(form, "name"),
        website: text(form, "website") || undefined,
        logo_url: text(form, "logo_url") || undefined,
      })}
    />
  );
}
