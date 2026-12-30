import type { DocumentStatus } from "@/features/documents/types/document";

/**
 * Ključevi keša na jednom mestu, da invalidacija posle mutacija pogađa sve
 * zavisne upite (npr. `["documents"]` osvežava i "moje" i "na čekanju").
 */
export const queryKeys = {
  profile: ["users", "me"] as const,
  sessions: ["auth", "sessions"] as const,
  googleSignup: ["google-signup"] as const,
  documents: {
    all: ["documents"] as const,
    my: (status?: DocumentStatus) =>
      ["documents", "my", status ?? "all"] as const,
    types: ["documents", "types"] as const,
    pending: ["documents", "pending"] as const,
  },
  simulations: {
    all: ["simulations"] as const,
    list: ["simulations", "list"] as const,
    // Van `all`: tekst se ne menja, pa ga čuvanje druge simulacije ne osvežava.
    explanations: ["simulation-explanation"] as const,
    explanation: (id: string) => ["simulation-explanation", id] as const,
    comparison: (request: string) =>
      ["simulations", "comparison", request] as const,
    recommendations: (request: string) =>
      ["simulations", "recommendations", request] as const,
  },
  inquiries: {
    all: ["inquiries"] as const,
    list: ["inquiries", "list"] as const,
    providers: ["inquiries", "providers"] as const,
    preview: (terms: string) => ["inquiries", "preview", terms] as const,
  },
  financialPlan: ["financial-plan"] as const,
  financings: ["financings"] as const,
  notifications: ["notifications"] as const,
  euribor: ["index-rates", "euribor"] as const,
  riskProfile: ["investment-profiles", "my"] as const,
  portfolios: {
    my: ["portfolios", "my"] as const,
    preview: (composition: string) =>
      ["portfolios", "preview", composition] as const,
  },
  admin: {
    resource: (name: string) => ["admin", name] as const,
    users: {
      all: ["admin", "users"] as const,
      list: (query: string) => ["admin", "users", "list", query] as const,
      detail: (id: string) => ["admin", "users", "detail", id] as const,
      partners: ["admin", "users", "partners"] as const,
    },
    profileCount: ["admin", "profile-count"] as const,
  },
  assets: {
    all: ["assets"] as const,
    list: (query: string) => ["assets", "list", query] as const,
    detail: (id: string) => ["assets", "detail", id] as const,
    affordable: (budget: string) => ["assets", "affordable", budget] as const,
    similar: (query: string) => ["assets", "similar", query] as const,
    tco: (id: string, years: number) => ["assets", "tco", id, years] as const,
  },
  correlations: {
    all: ["correlations"] as const,
    list: (query: string) => ["correlations", "list", query] as const,
  },
  financialProducts: {
    all: ["financial-products"] as const,
    detail: (id: string) => ["financial-products", "detail", id] as const,
    eligible: (assetId: string, query: string) =>
      ["financial-products", "eligible", assetId, query] as const,
  },
  productChanges: (id: string) => ["product-changes", id] as const,
  partnerPage: {
    all: ["partner-page"] as const,
    view: (slug: string) => ["partner-page", "view", slug] as const,
    offers: (slug: string, terms: string) =>
      ["partner-page", "offers", slug, terms] as const,
    qrCode: (url: string) => ["qr-code", url] as const,
  },
  partner: {
    all: ["partner"] as const,
    page: ["partner", "page"] as const,
    provider: ["partner", "provider"] as const,
    offers: ["partner", "offers"] as const,
    offer: (id: string) => ["partner", "offers", id] as const,
    inquiries: ["partner", "inquiries"] as const,
    inquiryList: (status: string, page: number) =>
      ["partner", "inquiries", status, page] as const,
  },
  analytics: (url: string, days: string) => ["analytics", url, days] as const,
  confirmEmail: (token: string) => ["confirm-email", token] as const,
  vehicleCost: (request: string) => ["vehicle-cost", request] as const,
};
