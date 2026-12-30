import type { PartnerPage } from 'src/common/entities/partner-page.entity';

/** Sve što kupac vidi na strani; isto koristi i pregled kod partnera. */
export const toPageView = (page: PartnerPage) => ({
  slug: page.slug,
  kind: page.provider_id ? ('house' as const) : ('salon' as const),
  name: page.salon_name ?? page.provider?.name ?? '',
  /** Menja se sa svakim novim logom, da pregledač ne prikaže stari. */
  logoVersion: page.logo_key?.split('/').pop()?.split('.')[0] ?? null,
  color: page.color,
  headline: page.headline,
  intro: page.intro,
  phone: page.phone,
  email: page.email,
  address: page.address,
  website: page.website,
});

export type PageView = ReturnType<typeof toPageView>;
