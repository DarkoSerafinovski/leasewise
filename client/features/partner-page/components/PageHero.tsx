import Image from "next/image";
import { Car } from "@/components/public/Car";
import { API_URL } from "@/lib/api";
import { getBandStyle } from "../brand-colors";
import type { PartnerPage } from "../types/page";

export const DEFAULT_HEADLINE = "Izračunajte svoju ratu";

/** `011 123-456` postaje adresa koju telefon ume da pozove. */
export const toPhoneHref = (phone: string) =>
  `tel:${phone.replace(/[^\d+]/g, "")}`;

export function PageLogo({
  page,
}: {
  page: Pick<PartnerPage, "slug" | "logoVersion">;
}) {
  if (!page.logoVersion) return null;
  return (
    // Bela podloga, jer su logotipi najčešće crtani za belu stranu.
    <span className="flex h-14 shrink-0 items-center bg-white px-2">
      <Image
        src={`${API_URL}/pages/${page.slug}/logo?v=${page.logoVersion}`}
        alt=""
        width={176}
        height={44}
        className="h-11 w-auto max-w-44 object-contain"
        unoptimized
      />
    </span>
  );
}

interface PageHeroProps {
  page: PartnerPage;
  /** Unos za obračun; u pregledu kod partnera ga nema. */
  children?: React.ReactNode;
}

/** Zaglavlje i traka u boji partnera; isto i na strani i u pregledu. */
export function PageHero({ page, children }: PageHeroProps) {
  const Title = children ? "h1" : "p";
  return (
    <>
      <div className="bg-background px-5 py-3 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2">
          <div className="flex min-w-0 items-center gap-4">
            <PageLogo page={page} />
            <strong className="text-xl leading-tight font-extrabold wrap-anywhere">
              {page.name}
            </strong>
          </div>
          {page.phone && (
            <a
              href={toPhoneHref(page.phone)}
              className="flex min-h-11 items-center text-lg font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
            >
              {page.phone}
            </a>
          )}
        </div>
      </div>
      <div
        style={getBandStyle(page.color)}
        className="overflow-hidden border-y border-border px-5 pt-10 sm:px-10"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
            <div className="lg:pb-10">
              <Title className="max-w-[16ch] text-5xl leading-none font-extrabold tracking-tight text-balance wrap-anywhere sm:text-6xl">
                {page.headline || DEFAULT_HEADLINE}
              </Title>
              {page.intro && (
                <p className="mt-5 max-w-[52ch] text-lg leading-relaxed whitespace-pre-line wrap-anywhere">
                  {page.intro}
                </p>
              )}
              {children && <div className="mt-8">{children}</div>}
            </div>
            <Car body="suv" viewBox="0 -70 1000 400" />
          </div>
        </div>
      </div>
    </>
  );
}
