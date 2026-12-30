"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AdminPage, LoadingBlock } from "@/features/admin/components/admin-ui";
import { getApiErrorMessage } from "@/lib/api-error";
import { LogoField } from "../components/LogoField";
import { DEFAULT_HEADLINE, PageHero } from "../components/PageHero";
import { ShareSection } from "../components/ShareSection";
import { useMyPage, useSavePage } from "../hooks/usePartnerPage";
import type { ManagedPage, PagePayload } from "../types/page";

const CHECKBOX = "h-5 w-5 shrink-0 accent-primary";

const toForm = (page: ManagedPage): PagePayload => ({
  color: page.color,
  headline: page.headline ?? "",
  intro: page.intro ?? "",
  phone: page.phone ?? "",
  email: page.email ?? "",
  address: page.address ?? "",
  website: page.website ?? "",
  offered_provider_ids: page.offeredProviderIds,
  is_published: page.isPublished,
});

function PageForm({ page }: { page: ManagedPage }) {
  const [form, setForm] = useState(() => toForm(page));
  const save = useSavePage();
  const introId = useId();
  const colorId = useId();

  const change = (values: Partial<PagePayload>) => {
    save.reset();
    setForm((current) => ({ ...current, ...values }));
  };
  const field = (
    name: "headline" | "phone" | "email" | "address" | "website",
  ) => ({
    name,
    value: form[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      change({ [name]: event.target.value }),
  });

  return (
    <div className="space-y-10">
      <ShareSection page={page} />

      <section>
        <h2 className="mb-3 text-2xl font-extrabold tracking-tight">
          Kako kupci vide vrh strane
        </h2>
        <div className="border border-border">
          <PageHero page={{ ...page, ...form }} />
        </div>
      </section>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(form);
        }}
        className="max-w-3xl space-y-10"
      >
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold tracking-tight">Izgled</h2>
          <LogoField page={page} />
          <div>
            <label htmlFor={colorId} className="block text-sm font-semibold">
              Vaša boja
            </label>
            <input
              id={colorId}
              type="color"
              value={form.color}
              onChange={(event) => change({ color: event.target.value })}
              className="mt-1.5 h-12 w-24 cursor-pointer border border-input bg-card p-1"
            />
            <p className="mt-1.5 text-sm text-subtle">
              Boju slova biramo sami, da se tekst uvek dobro čita.
            </p>
          </div>
          <Input
            label="Naslov"
            maxLength={80}
            placeholder={DEFAULT_HEADLINE}
            {...field("headline")}
          />
          <div className="space-y-1.5">
            <label htmlFor={introId} className="block text-sm font-semibold">
              Kratak opis (nije obavezno)
            </label>
            <textarea
              id={introId}
              rows={3}
              maxLength={400}
              value={form.intro}
              onChange={(event) => change({ intro: event.target.value })}
              className="w-full border border-input bg-card px-4 py-3 text-base font-medium focus:border-primary focus:ring-2 focus:ring-ring focus:outline-none"
            />
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold tracking-tight">Kontakt</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Telefon"
              type="tel"
              maxLength={25}
              {...field("phone")}
            />
            <Input
              label="Email"
              type="email"
              maxLength={255}
              hint="Na njega stižu pitanja za ponude."
              {...field("email")}
            />
            <Input
              label="Adresa (nije obavezno)"
              maxLength={160}
              {...field("address")}
            />
            <Input
              label="Sajt (nije obavezno)"
              type="url"
              maxLength={255}
              placeholder="https://"
              {...field("website")}
            />
          </div>
        </section>

        {page.kind === "salon" && (
          <fieldset>
            <legend className="text-2xl font-extrabold tracking-tight">
              Čije ponude prikazujete
            </legend>
            <div className="mt-3 grid gap-x-8 sm:grid-cols-2">
              {page.providers.map(({ id, name }) => (
                <label
                  key={id}
                  className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-border font-semibold"
                >
                  <input
                    type="checkbox"
                    className={CHECKBOX}
                    checked={form.offered_provider_ids.includes(id)}
                    onChange={({ target }) =>
                      change({
                        offered_provider_ids: target.checked
                          ? [...form.offered_provider_ids, id]
                          : form.offered_provider_ids.filter(
                              (chosen) => chosen !== id,
                            ),
                      })
                    }
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="space-y-4 border-t-2 border-foreground pt-5">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-lg font-bold">
            <input
              type="checkbox"
              className={CHECKBOX}
              checked={form.is_published}
              onChange={({ target }) =>
                change({ is_published: target.checked })
              }
            />
            Objavite stranu
          </label>
          <Button type="submit" isLoading={save.isPending}>
            Sačuvajte izmene
          </Button>
          {save.error && (
            <p role="alert" className="font-semibold text-danger">
              {getApiErrorMessage(save.error, "Izmene nisu sačuvane.")}
            </p>
          )}
          {save.isSuccess && (
            <p role="status" className="font-semibold">
              Izmene su sačuvane.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

/** Partner uređuje javnu stranu svoje kuće ili salona. */
export default function MyPageView() {
  const { data: page, error, isPending } = useMyPage();
  return (
    <AdminPage
      title="Vaša strana"
      lead={
        page?.kind === "salon"
          ? "Strana sa kalkulatorom i ponudama kuća koje izaberete. Podelite je linkom ili QR kodom u salonu."
          : "Strana sa kalkulatorom i samo vašim ponudama. Podelite je linkom ili QR kodom."
      }
      error={error && getApiErrorMessage(error, "Stranu nije moguće učitati.")}
    >
      {isPending && <LoadingBlock />}
      {page && <PageForm page={page} />}
    </AdminPage>
  );
}
